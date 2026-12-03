import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { creatorProfiles } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { applyToCampaign, campaignNotificationDetails } from "@/lib/campaigns";
import { sendCampaignInterestEmail } from "@/lib/email";
import { formString, isSameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response("Invalid request origin", { status: 403 });
  const user = await requireUser("creator");
  const [profile] = await db.select().from(creatorProfiles).where(eq(creatorProfiles.userId, user.id)).limit(1);
  if (!profile || profile.status !== "approved") return NextResponse.redirect(new URL("/creator/campaigns?application=approval", request.url), 303);
  const form = await request.formData();
  const campaignId = formString(form, "campaignId");
  const message = formString(form, "message").trim().slice(0, 600) || null;
  if (!/^[0-9a-f-]{36}$/i.test(campaignId)) return NextResponse.redirect(new URL("/creator/campaigns?application=invalid", request.url), 303);
  const created = await applyToCampaign(campaignId, profile.id, message);
  if (!created) return NextResponse.redirect(new URL("/creator/campaigns?application=existing", request.url), 303);
  const details = await campaignNotificationDetails(campaignId);
  if (details) await sendCampaignInterestEmail({ to: details.brandEmail, businessName: details.businessName, campaignTitle: details.title, productName: details.productName, insiderName: profile.displayName, insiderEmail: user.email });
  return NextResponse.redirect(new URL("/creator/campaigns?application=sent", request.url), 303);
}
