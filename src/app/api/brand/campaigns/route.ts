import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { brandProfiles } from "@/db/schema";
import { getBrandMembership } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { createCampaign } from "@/lib/campaigns";
import { formString, isSameOrigin } from "@/lib/security";
import { storeImage } from "@/lib/storage";

const schema = z.object({
  title: z.string().trim().min(3).max(120), productName: z.string().trim().min(2).max(120),
  productDescription: z.string().trim().min(20).max(2000), category: z.string().trim().min(2).max(100),
  productCount: z.coerce.number().int().min(1).max(10000), eligibility: z.string().trim().max(1000),
  requirements: z.string().trim().min(10).max(2000), instagramDeliverable: z.string().trim().min(5).max(1000),
  deadline: z.coerce.date().refine((date) => date.getTime() > Date.now(), "Choose a future deadline"),
  customQuestions: z.string().trim().max(3000),
});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response("Invalid request origin", { status: 403 });
  const user = await requireUser("brand");
  const membership = await getBrandMembership(user.id);
  if (!membership.hasAccess) return NextResponse.redirect(new URL("/brand/dashboard?campaign=membership#campaigns", request.url), 303);
  const [brand] = await db.select().from(brandProfiles).where(eq(brandProfiles.userId, user.id)).limit(1);
  if (!brand) return NextResponse.redirect(new URL("/brand/dashboard?campaign=profile#campaigns", request.url), 303);
  const form = await request.formData();
  const parsed = schema.safeParse(Object.fromEntries(["title","productName","productDescription","category","productCount","eligibility","requirements","instagramDeliverable","deadline","customQuestions"].map((key) => [key, formString(form, key)])));
  if (!parsed.success) return NextResponse.redirect(new URL(`/brand/dashboard?campaign=${encodeURIComponent(parsed.error.issues[0]?.message || "invalid")}#campaigns`, request.url), 303);
  const image = form.get("productImage");
  let productImageUrl: string | null = null;
  if (image instanceof File && image.size > 0) {
    try {
      productImageUrl = (await storeImage(image, "public")).publicUrl;
    } catch {
      return NextResponse.redirect(new URL("/brand/dashboard?campaign=image#campaigns", request.url), 303);
    }
  }
  await createCampaign({ brandId: brand.id, ...parsed.data, productImageUrl, status: "live" });
  return NextResponse.redirect(new URL("/brand/dashboard?campaign=created#campaigns", request.url), 303);
}
