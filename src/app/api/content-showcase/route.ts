import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { creatorProfiles, portfolioAssets } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/security";
import { deletePublicMedia, publicStorageKey, showcaseContentTypes, storeShowcaseMedia } from "@/lib/storage";

export const runtime = "nodejs";
const maxItems = 10;

async function creatorForRequest() {
  const user = await getCurrentUser();
  if (!user || user.role !== "creator") return null;
  const [profile] = await db.select({ id: creatorProfiles.id }).from(creatorProfiles).where(eq(creatorProfiles.userId, user.id)).limit(1);
  return profile ? { user, profile } : null;
}

async function orderedAssets(creatorId: string) {
  return db.select().from(portfolioAssets).where(eq(portfolioAssets.creatorId, creatorId)).orderBy(asc(portfolioAssets.sortOrder), asc(portfolioAssets.createdAt));
}

async function resequence(creatorId: string) {
  const rows = await orderedAssets(creatorId);
  await db.transaction(async (tx) => {
    for (const [index, row] of rows.entries()) {
      if (row.sortOrder !== index) await tx.update(portfolioAssets).set({ sortOrder: index }).where(eq(portfolioAssets.id, row.id));
    }
  });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response("Invalid request origin", { status: 403 });
  const context = await creatorForRequest();
  if (!context) return new Response("Unauthorised", { status: 401 });
  const allowed = await checkRateLimit(context.user.id, "content-showcase", 40, 60);
  if (!allowed) return NextResponse.json({ error: "Too many changes. Please wait and try again." }, { status: 429 });

  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      const replaceId = typeof form.get("replaceId") === "string" ? String(form.get("replaceId")) : "";
      if (!(file instanceof File)) throw new Error("Choose a photograph or video first.");
      const assets = await orderedAssets(context.profile.id);
      if (!replaceId && assets.length >= maxItems) throw new Error("All 10 showcase spaces are in use.");
      const existing = replaceId ? assets.find((item) => item.id === replaceId) : null;
      if (replaceId && !existing) throw new Error("Showcase item not found.");
      const stored = await storeShowcaseMedia(file);
      const type = file.type.startsWith("video/") ? "video" : "image";
      if (existing) {
        await db.update(portfolioAssets).set({ type, url: stored.publicUrl, thumbnailUrl: null, altText: "Instagram content showcase item", approved: false }).where(and(eq(portfolioAssets.id, existing.id), eq(portfolioAssets.creatorId, context.profile.id)));
        await deletePublicMedia(publicStorageKey(existing.url));
      } else {
        await db.insert(portfolioAssets).values({ creatorId: context.profile.id, type, url: stored.publicUrl, altText: "Instagram content showcase item", sortOrder: assets.length, approved: false });
      }
      return NextResponse.json({ ok: true });
    }

    const input = await request.json() as { action?: string; assetId?: string; direction?: string; pathname?: string; contentType?: string };
    const assets = await orderedAssets(context.profile.id);

    if (input.action === "register") {
      if (!input.pathname?.startsWith(`public/showcase/${context.profile.id}/`)) throw new Error("Invalid upload path.");
      if (!input.contentType || !showcaseContentTypes.includes(input.contentType as (typeof showcaseContentTypes)[number])) throw new Error("Unsupported file type.");
      const existing = input.assetId ? assets.find((item) => item.id === input.assetId) : null;
      if (input.assetId && !existing) throw new Error("Showcase item not found.");
      if (!existing && assets.length >= maxItems) throw new Error("All 10 showcase spaces are in use.");
      const url = `/api/media?key=${encodeURIComponent(input.pathname)}`;
      const type = input.contentType.startsWith("video/") ? "video" : "image";
      if (existing) {
        await db.update(portfolioAssets).set({ type, url, thumbnailUrl: null, altText: "Instagram content showcase item", approved: false }).where(and(eq(portfolioAssets.id, existing.id), eq(portfolioAssets.creatorId, context.profile.id)));
        await deletePublicMedia(publicStorageKey(existing.url));
      } else {
        await db.insert(portfolioAssets).values({ creatorId: context.profile.id, type, url, altText: "Instagram content showcase item", sortOrder: assets.length, approved: false });
      }
      return NextResponse.json({ ok: true });
    }

    const asset = input.assetId ? assets.find((item) => item.id === input.assetId) : null;
    if (!asset) throw new Error("Showcase item not found.");
    if (input.action === "remove") {
      await db.delete(portfolioAssets).where(and(eq(portfolioAssets.id, asset.id), eq(portfolioAssets.creatorId, context.profile.id)));
      await resequence(context.profile.id);
      await deletePublicMedia(publicStorageKey(asset.url));
      return NextResponse.json({ ok: true });
    }
    if (input.action === "move") {
      const index = assets.findIndex((item) => item.id === asset.id);
      const nextIndex = input.direction === "earlier" ? index - 1 : input.direction === "later" ? index + 1 : -1;
      if (nextIndex < 0 || nextIndex >= assets.length) return NextResponse.json({ ok: true });
      const other = assets[nextIndex];
      await db.transaction(async (tx) => {
        await tx.update(portfolioAssets).set({ sortOrder: other.sortOrder }).where(eq(portfolioAssets.id, asset.id));
        await tx.update(portfolioAssets).set({ sortOrder: asset.sortOrder }).where(eq(portfolioAssets.id, other.id));
      });
      return NextResponse.json({ ok: true });
    }
    throw new Error("Unsupported showcase action.");
  } catch (error) {
    const message = error instanceof Error && error.message === "invalid_file" ? "Use a JPG, PNG, WebP, MP4, MOV or WebM file within the size limit." : error instanceof Error ? error.message : "The showcase could not be updated.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
