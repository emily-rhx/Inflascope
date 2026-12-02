import { eq } from "drizzle-orm";
import { db } from "@/db";
import { creatorProfiles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { readPrivateImage } from "@/lib/storage";

export const runtime = "nodejs";
type Props = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Props) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return new Response("Unauthorised", { status: 401 });
  const { id } = await params;
  const [profile] = await db.select({ pendingChanges: creatorProfiles.pendingChanges }).from(creatorProfiles).where(eq(creatorProfiles.id, id)).limit(1);
  const pending = profile?.pendingChanges as { followerProofPath?: unknown } | null;
  const path = typeof pending?.followerProofPath === "string" ? pending.followerProofPath : "";
  if (!path) return new Response("Not found", { status: 404 });
  try {
    const image = await readPrivateImage(path);
    return new Response(image.bytes as BodyInit, { headers: { "Content-Type": image.contentType, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
