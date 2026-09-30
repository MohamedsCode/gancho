import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getMediaStorage } from "@/lib/media-storage";

export const runtime = "nodejs";

const allowedTypes = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"], ["image/avif", "avif"]]);
const maxBytes = 5 * 1024 * 1024;

function matchesSignature(bytes: Uint8Array, mimeType: string) {
  if (mimeType === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mimeType === "image/png") return bytes.slice(0, 8).every((value, index) => value === [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a][index]);
  if (mimeType === "image/webp") return new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
  if (mimeType === "image/avif") return new TextDecoder().decode(bytes.slice(4, 12)).includes("ftypavif") || new TextDecoder().decode(bytes.slice(4, 12)).includes("ftypavis");
  return false;
}

export async function POST(request: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const altText = String(formData.get("altText") || "").trim();
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
    const extension = allowedTypes.get(file.type);
    if (!extension) return NextResponse.json({ error: "Use a JPEG, PNG, WebP, or AVIF image." }, { status: 415 });
    if (file.size <= 0 || file.size > maxBytes) return NextResponse.json({ error: "Images must be smaller than 5 MB." }, { status: 413 });
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!matchesSignature(bytes, file.type)) return NextResponse.json({ error: "The file contents do not match the selected image type." }, { status: 415 });
    const optimized = await sharp(bytes).rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true });
    const storageKey = `${randomUUID()}.webp`;
    const stored = await getMediaStorage().save(optimized.data, storageKey);
    const asset = await db.mediaAsset.create({ data: { ...stored, filename: file.name.slice(0, 255), mimeType: "image/webp", size: optimized.data.byteLength, width: optimized.info.width, height: optimized.info.height, altText: altText || null } });
    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "The image could not be uploaded. Check the media storage configuration." }, { status: 500 });
  }
}
