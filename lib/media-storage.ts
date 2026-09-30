import "server-only";
import { del, put } from "@vercel/blob";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export type StoredMedia = { url: string; storageKey: string };

export interface MediaStorage {
  save(bytes: Uint8Array, storageKey: string): Promise<StoredMedia>;
  delete(storageKey: string): Promise<void>;
}

class FilesystemMediaStorage implements MediaStorage {
  constructor(private directory: string, private publicBase: string) {}
  async save(bytes: Uint8Array, storageKey: string) {
    const directory = path.resolve(this.directory);
    await mkdir(directory, { recursive: true });
    const target = path.resolve(directory, storageKey);
    if (!target.startsWith(`${directory}${path.sep}`)) throw new Error("Invalid media path.");
    await writeFile(target, bytes, { flag: "wx" });
    return { storageKey, url: `${this.publicBase.replace(/\/$/, "")}/${storageKey}` };
  }
  async delete(storageKey: string) {
    const directory = path.resolve(this.directory);
    const target = path.resolve(directory, storageKey);
    if (!target.startsWith(`${directory}${path.sep}`)) throw new Error("Invalid media path.");
    await unlink(target).catch(() => undefined);
  }
}

class VercelBlobMediaStorage implements MediaStorage {
  async save(bytes: Uint8Array, storageKey: string) {
    const blob = await put(`gancho-media/${storageKey}`, Buffer.from(bytes), {
      access: "public",
      addRandomSuffix: false,
      contentType: "image/webp",
    });
    return { storageKey: blob.pathname, url: blob.url };
  }
  async delete(storageKey: string) {
    await del(storageKey);
  }
}

export function getMediaStorage(): MediaStorage {
  if (process.env.BLOB_STORE_ID) return new VercelBlobMediaStorage();
  if (process.env.NODE_ENV === "production") {
    if (!process.env.MEDIA_UPLOAD_DIR || !process.env.MEDIA_PUBLIC_BASE_URL) throw new Error("Production media storage is not configured.");
    return new FilesystemMediaStorage(process.env.MEDIA_UPLOAD_DIR, process.env.MEDIA_PUBLIC_BASE_URL);
  }
  return new FilesystemMediaStorage(path.join(process.cwd(), "public", "uploads"), "/uploads");
}
