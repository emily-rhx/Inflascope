import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { creatorProfiles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isSameOrigin } from "@/lib/security";
import { showcaseContentTypes, storageMode } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response("Invalid request origin", { status: 403 });
  if (storageMode() !== "vercel") return new Response("Direct upload is unavailable", { status: 409 });

  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      request,
      body,
      onBeforeGenerateToken: async (pathname) => {
        const user = await getCurrentUser();
        if (!user || user.role !== "creator") throw new Error("Unauthorised");
        const [profile] = await db.select({ id: creatorProfiles.id }).from(creatorProfiles).where(eq(creatorProfiles.userId, user.id)).limit(1);
        if (!profile) throw new Error("Profile not found");
        if (!pathname.startsWith(`public/showcase/${profile.id}/`)) throw new Error("Invalid upload path");
        return {
          allowedContentTypes: [...showcaseContentTypes],
          maximumSizeInBytes: 50 * 1024 * 1024,
          addRandomSuffix: false,
          allowOverwrite: false,
          cacheControlMaxAge: 31_536_000,
          tokenPayload: profile.id,
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload could not be authorised";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
