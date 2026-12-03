import { randomUUID } from "crypto";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { del, get, put } from "@vercel/blob";

const acceptedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

export const showcaseContentTypes = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm", "video/quicktime"] as const;
const showcaseTypes = new Map([
  ...acceptedTypes,
  ["video/mp4", "mp4"],
  ["video/webm", "webm"],
  ["video/quicktime", "mov"],
]);

export function storageMode(): "vercel" | "s3" | "local" | null {
  if (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN) return "vercel";
  if (process.env.OBJECT_STORAGE_ENDPOINT && process.env.OBJECT_STORAGE_BUCKET && process.env.OBJECT_STORAGE_ACCESS_KEY_ID && process.env.OBJECT_STORAGE_SECRET_ACCESS_KEY && process.env.OBJECT_STORAGE_PUBLIC_BASE_URL) return "s3";
  if (process.env.ALLOW_LOCAL_UPLOADS === "true") return "local";
  return null;
}

function validMagic(bytes: Uint8Array, type: string) {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (type === "image/webp") return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (type === "video/mp4" || type === "video/quicktime") return String.fromCharCode(...bytes.slice(4, 8)) === "ftyp";
  if (type === "video/webm") return bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
  return false;
}

function client() {
  return new S3Client({
    region: process.env.OBJECT_STORAGE_REGION || "auto",
    endpoint: process.env.OBJECT_STORAGE_ENDPOINT,
    forcePathStyle: process.env.OBJECT_STORAGE_FORCE_PATH_STYLE === "true",
    credentials: { accessKeyId: process.env.OBJECT_STORAGE_ACCESS_KEY_ID!, secretAccessKey: process.env.OBJECT_STORAGE_SECRET_ACCESS_KEY! },
  });
}

export async function storeImage(file: File, visibility: "public" | "private") {
  const extension = acceptedTypes.get(file.type);
  if (!extension || file.size < 100 || file.size > 4 * 1024 * 1024) throw new Error("invalid_file");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!validMagic(bytes, file.type)) throw new Error("invalid_file");
  const key = `${visibility}/${new Date().getUTCFullYear()}/${randomUUID()}.${extension}`;
  const mode = storageMode();
  if (!mode) throw new Error("storage_unavailable");
  if (mode === "vercel") {
    await put(key, file, {
      access: "private",
      contentType: file.type,
      addRandomSuffix: false,
      cacheControlMaxAge: visibility === "public" ? 31_536_000 : 60,
    });
    return {
      key,
      publicUrl: visibility === "public" ? `/api/media?key=${encodeURIComponent(key)}` : null,
      contentType: file.type,
    };
  }
  if (mode === "s3") {
    await client().send(new PutObjectCommand({ Bucket: process.env.OBJECT_STORAGE_BUCKET!, Key: key, Body: bytes, ContentType: file.type, CacheControl: visibility === "public" ? "public, max-age=31536000, immutable" : "no-store", ACL: visibility === "public" ? "public-read" : "private" }));
    return { key, publicUrl: visibility === "public" ? `${process.env.OBJECT_STORAGE_PUBLIC_BASE_URL!.replace(/\/$/, "")}/${key}` : null, contentType: file.type };
  }
  const base = visibility === "public" ? path.join(process.cwd(), "public", "uploads") : path.join(process.cwd(), "storage", "private");
  const localName = `${randomUUID()}.${extension}`;
  await mkdir(base, { recursive: true });
  await writeFile(path.join(base, localName), bytes, { flag: "wx" });
  return { key: `${visibility}/${localName}`, publicUrl: visibility === "public" ? `/uploads/${localName}` : null, contentType: file.type };
}

export function validateShowcaseMedia(file: File) {
  const extension = showcaseTypes.get(file.type);
  const limit = file.type.startsWith("video/") ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
  if (!extension || file.size < 100 || file.size > limit) throw new Error("invalid_file");
  return extension;
}

export async function storeShowcaseMedia(file: File) {
  const extension = validateShowcaseMedia(file);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!validMagic(bytes, file.type)) throw new Error("invalid_file");
  const key = `public/showcase/${new Date().getUTCFullYear()}/${randomUUID()}.${extension}`;
  const mode = storageMode();
  if (!mode) throw new Error("storage_unavailable");
  if (mode === "vercel") {
    await put(key, file, { access: "private", contentType: file.type, addRandomSuffix: false, cacheControlMaxAge: 31_536_000 });
    return { key, publicUrl: `/api/media?key=${encodeURIComponent(key)}`, contentType: file.type };
  }
  if (mode === "s3") {
    await client().send(new PutObjectCommand({ Bucket: process.env.OBJECT_STORAGE_BUCKET!, Key: key, Body: bytes, ContentType: file.type, CacheControl: "public, max-age=31536000, immutable", ACL: "public-read" }));
    return { key, publicUrl: `${process.env.OBJECT_STORAGE_PUBLIC_BASE_URL!.replace(/\/$/, "")}/${key}`, contentType: file.type };
  }
  const base = path.join(process.cwd(), "public", "uploads");
  const localName = `${randomUUID()}.${extension}`;
  await mkdir(base, { recursive: true });
  await writeFile(path.join(base, localName), bytes, { flag: "wx" });
  return { key: `public/${localName}`, publicUrl: `/uploads/${localName}`, contentType: file.type };
}

export function publicStorageKey(url: string) {
  if (url.startsWith("/api/media?")) return new URLSearchParams(url.split("?")[1]).get("key");
  if (url.startsWith("/uploads/")) return `public/${path.basename(url)}`;
  try {
    const pathname = decodeURIComponent(new URL(url).pathname);
    const marker = pathname.indexOf("/public/");
    return marker >= 0 ? pathname.slice(marker + 1) : null;
  } catch { return null; }
}

export async function deletePublicMedia(key: string | null) {
  if (!key || !key.startsWith("public/")) return;
  const mode = storageMode();
  if (mode === "vercel") await del(key);
  else if (mode === "s3") await client().send(new DeleteObjectCommand({ Bucket: process.env.OBJECT_STORAGE_BUCKET!, Key: key }));
  else if (mode === "local") await unlink(path.join(process.cwd(), "public", "uploads", path.basename(key))).catch(() => undefined);
}

export async function readPrivateImage(key: string) {
  if (!key.startsWith("private/")) throw new Error("invalid_key");
  const mode = storageMode();
  if (mode === "vercel") {
    const result = await get(key, { access: "private" });
    if (!result || result.statusCode !== 200 || !result.stream) throw new Error("not_found");
    return { bytes: result.stream, contentType: result.blob.contentType || "application/octet-stream" };
  }
  if (mode === "s3") {
    const result = await client().send(new GetObjectCommand({ Bucket: process.env.OBJECT_STORAGE_BUCKET!, Key: key }));
    if (!result.Body) throw new Error("not_found");
    return { bytes: await result.Body.transformToByteArray(), contentType: result.ContentType || "application/octet-stream" };
  }
  if (mode === "local") {
    const name = path.basename(key);
    const bytes = await readFile(path.join(process.cwd(), "storage", "private", name));
    const extension = path.extname(name).toLowerCase();
    return { bytes, contentType: extension === ".png" ? "image/png" : extension === ".webp" ? "image/webp" : "image/jpeg" };
  }
  throw new Error("storage_unavailable");
}

export async function readPublicImage(key: string) {
  if (!key.startsWith("public/")) throw new Error("invalid_key");
  const mode = storageMode();
  if (mode === "vercel") {
    const result = await get(key, { access: "private" });
    if (!result || result.statusCode !== 200 || !result.stream) throw new Error("not_found");
    return { bytes: result.stream, contentType: result.blob.contentType || "application/octet-stream" };
  }
  throw new Error("not_found");
}
