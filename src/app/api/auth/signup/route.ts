import { randomBytes } from "crypto";
import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { brandProfiles, collaborationPreferences, creatorContacts, creatorProfiles, emailVerificationTokens, socialAccounts, users } from "@/db/schema";
import { createSession, tokenDigest } from "@/lib/auth";
import { sendAccountEmail } from "@/lib/email";
import { brandAccountsOpen } from "@/lib/launch";
import { checkRateLimit, requestFingerprint } from "@/lib/rate-limit";
import { formString, isSameOrigin } from "@/lib/security";
import { slugify } from "@/lib/utils";
import { creatorSignupDetailsSchema, firstZodError, signupSchema } from "@/lib/validation";
import { storeImage } from "@/lib/storage";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response("Invalid request origin", { status: 403 });
  const form = await request.formData();
  const input = { email: formString(form, "email"), password: formString(form, "password"), displayName: formString(form, "displayName"), role: formString(form, "role"), businessName: formString(form, "businessName") || undefined, over18: formString(form, "over18") || undefined, terms: formString(form, "terms") };
  const back = input.role === "brand" ? "/signup/brand" : "/signup/creator";
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success || parsed.data.over18 !== "on") {
    const message = parsed.success ? "You must confirm you are 18 or over" : firstZodError(parsed.error);
    return NextResponse.redirect(new URL(`${back}?error=${encodeURIComponent(message)}`, request.url), 303);
  }
  if (parsed.data.role === "brand" && !(await brandAccountsOpen())) return NextResponse.redirect("https://inflascope.co.uk/#membership", 303);
  if (parsed.data.role === "brand" && !parsed.data.businessName) return NextResponse.redirect(new URL(`${back}?error=${encodeURIComponent("Enter your business name")}`, request.url), 303);
  const creatorDetails = parsed.data.role === "creator" ? creatorSignupDetailsSchema.safeParse({
    phone: formString(form, "phone"),
    phonePrivate: formString(form, "phonePrivate") === "on",
    location: formString(form, "location"),
    platform: formString(form, "platform"),
    followers: formString(form, "followers"),
    socialPlatforms: form.getAll("socialPlatforms").map(String),
    socialHandles: formString(form, "socialHandles"),
    contentCategories: form.getAll("contentCategories").map(String),
    ugc: formString(form, "ugc") === "on",
    marketingConsent: formString(form, "marketingConsent") === "on",
  }) : null;
  if (creatorDetails && !creatorDetails.success) return NextResponse.redirect(new URL(`${back}?error=${encodeURIComponent(firstZodError(creatorDetails.error))}`, request.url), 303);
  let profilePicture: Awaited<ReturnType<typeof storeImage>> | null = null;
  let followerProof: Awaited<ReturnType<typeof storeImage>> | null = null;
  if (creatorDetails?.success) {
    try {
      const profileFile = form.get("profilePicture");
      const proofFile = form.get("followerProof");
      if (!(profileFile instanceof File) || !(proofFile instanceof File)) throw new Error("invalid_file");
      [profilePicture, followerProof] = await Promise.all([storeImage(profileFile, "public"), storeImage(proofFile, "private")]);
    } catch {
      return NextResponse.redirect(new URL(`${back}?error=${encodeURIComponent("Upload a valid profile picture and follower-proof image (JPEG, PNG or WebP, up to 4 MB each)")}`, request.url), 303);
    }
  }
  const allowed = await checkRateLimit(requestFingerprint(request, parsed.data.email), "signup", 5, 30);
  if (!allowed) return NextResponse.redirect(new URL(`${back}?error=${encodeURIComponent("Too many attempts. Please try again later.")}`, request.url), 303);
  const passwordHash = await hash(parsed.data.password, 12);
  const verifyToken = randomBytes(32).toString("base64url");
  try {
    const user = await db.transaction(async (tx) => {
      const [created] = await tx.insert(users).values({ email: parsed.data.email, passwordHash, role: parsed.data.role, displayName: parsed.data.displayName }).returning();
      if (parsed.data.role === "creator") {
        const slug = `${slugify(parsed.data.displayName) || "insider"}-${created.id.slice(0, 6)}`;
        const details = creatorDetails!.data;
        const mainHandleLine = details.socialHandles.split(/\r?\n/).find((line) => line.toLowerCase().includes(details.platform.toLowerCase())) || details.socialHandles.split(/\r?\n/)[0] || details.socialHandles;
        const mainHandle = mainHandleLine.replace(/^[^:@]+:\s*/, "").trim().replace(/^@/, "");
        const [profile] = await tx.insert(creatorProfiles).values({
          userId: created.id,
          slug,
          displayName: parsed.data.displayName,
          photoUrl: profilePicture!.publicUrl,
          city: details.location,
          shortIntro: "Inflascope Insider open to relevant gifted-product testing.",
          brandInterests: details.contentCategories.join(", "),
          status: "draft",
          pendingChanges: {
            phone: details.phone,
            phonePrivate: details.phonePrivate,
            socialPlatforms: details.socialPlatforms,
            socialHandles: details.socialHandles,
            mainPlatform: details.platform,
            followers: details.followers,
            followerProofPath: followerProof!.key,
            contentCategories: details.contentCategories,
            ugc: details.ugc,
            marketingConsent: details.marketingConsent,
            profile: { displayName: parsed.data.displayName, photoUrl: profilePicture!.publicUrl, city: details.location, brandInterests: details.contentCategories.join(", ") },
            socials: [{ platform: details.platform.toLowerCase(), handle: mainHandle, followerCount: details.followers }],
            preference: { considersGifting: true, considersPaid: false, formats: details.ugc ? ["Brand-owned content"] : [], minimumStartingPrice: null, typicalTurnaround: null },
            capturedDuringSignup: true,
          },
        }).returning();
        await tx.insert(collaborationPreferences).values({
          creatorId: profile.id,
          considersGifting: true,
          considersPaid: false,
          formats: details.ugc ? ["Brand-owned content"] : [],
        });
        await tx.insert(creatorContacts).values({
          creatorId: profile.id,
          businessEmail: parsed.data.email,
          instagramUrl: details.socialPlatforms.includes("Instagram") && mainHandle ? `https://instagram.com/${mainHandle}` : null,
          tiktokUrl: details.socialPlatforms.includes("TikTok") && mainHandle ? `https://tiktok.com/@${mainHandle}` : null,
          shareEmail: true,
          shareInstagram: details.socialPlatforms.includes("Instagram"),
          shareTiktok: details.socialPlatforms.includes("TikTok"),
        });
        const mainPlatform = details.platform.toLowerCase();
        if ((mainPlatform === "instagram" || mainPlatform === "tiktok") && mainHandle) await tx.insert(socialAccounts).values({ creatorId: profile.id, platform: mainPlatform, handle: mainHandle, followerCount: details.followers });
      } else {
        await tx.insert(brandProfiles).values({ userId: created.id, businessName: parsed.data.businessName!, contactName: parsed.data.displayName });
      }
      await tx.insert(emailVerificationTokens).values({ userId: created.id, tokenHash: tokenDigest(verifyToken), expiresAt: new Date(Date.now() + 24 * 60 * 60_000) });
      return created;
    });
    await createSession(user.id);
    const delivery = await sendAccountEmail({ to: user.email, token: verifyToken, kind: "verify" });
    return NextResponse.redirect(new URL(`/verify-email?sent=${delivery.sent ? "1" : "0"}`, request.url), 303);
  } catch (error) {
    const duplicate = error instanceof Error && (error.message.includes("users_email_unique") || error.message.includes("duplicate key"));
    return NextResponse.redirect(new URL(`${back}?error=${encodeURIComponent(duplicate ? "An account with that email already exists" : "We could not create your account. Please try again.")}`, request.url), 303);
  }
}
