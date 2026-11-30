import path from "path";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { readCv } from "@/lib/cv-storage";
import { CV_TYPES } from "@/lib/cv-rules";

// Unduh CV tersimpan milik kandidat yang sedang login.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const u = await prisma.user.findUnique({ where: { id: user.id }, select: { cvFile: true, cvName: true } });
  if (!u?.cvFile || !u.cvName) return new Response("Belum ada CV", { status: 404 });
  const file = await readCv(u.cvFile);
  if (!file) return new Response("File CV tidak ditemukan", { status: 404 });
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": CV_TYPES[path.extname(u.cvName).toLowerCase()] ?? "application/octet-stream",
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(u.cvName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
