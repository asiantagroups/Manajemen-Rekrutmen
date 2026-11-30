import "server-only";
import { randomUUID } from "crypto";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import { del, get, put } from "@vercel/blob";

// Penyimpanan CV:
// - Produksi (Vercel): Vercel Blob, jika BLOB_READ_WRITE_TOKEN tersedia. Utamakan akses private.
// - Lokal: folder storage/cv (tidak bisa diakses publik).
// Nilai yang disimpan di database: "blob-private:<pathname>", "blob-public:<url>", atau nama file lokal.

const LOCAL_DIR = path.join(process.cwd(), "storage", "cv");
const blobEnabled = () => !!process.env.BLOB_READ_WRITE_TOKEN;

export async function saveCv(data: Buffer, ext: string, contentType: string): Promise<string> {
  const name = `cv/${randomUUID()}${ext}`;
  if (blobEnabled()) {
    try {
      const b = await put(name, data, { access: "private", contentType, addRandomSuffix: true });
      return `blob-private:${b.pathname}`;
    } catch (e) {
      // Store Blob yang dibuat sebagai "public" tidak menerima access private.
      console.warn("[cv-storage] private upload gagal, memakai public dengan URL acak:", (e as Error).message);
      const b = await put(name, data, { access: "public", contentType, addRandomSuffix: true });
      return `blob-public:${b.url}`;
    }
  }
  await mkdir(LOCAL_DIR, { recursive: true });
  const file = path.basename(name);
  await writeFile(path.join(LOCAL_DIR, file), data);
  return file;
}

export async function readCv(key: string): Promise<Uint8Array | null> {
  try {
    if (key.startsWith("blob-private:")) {
      const r = await get(key.slice("blob-private:".length), { access: "private" });
      return r ? new Uint8Array(await new Response(r.stream).arrayBuffer()) : null;
    }
    if (key.startsWith("blob-public:")) {
      const res = await fetch(key.slice("blob-public:".length));
      return res.ok ? new Uint8Array(await res.arrayBuffer()) : null;
    }
    return new Uint8Array(await readFile(path.join(LOCAL_DIR, path.basename(key))));
  } catch {
    return null;
  }
}

export async function deleteCv(key: string) {
  try {
    if (key.startsWith("blob-private:")) await del(key.slice("blob-private:".length));
    else if (key.startsWith("blob-public:")) await del(key.slice("blob-public:".length));
    else await unlink(path.join(LOCAL_DIR, path.basename(key)));
  } catch {
    /* abaikan */
  }
}
