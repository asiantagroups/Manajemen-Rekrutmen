import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

// Unduh CV: hanya pelamar sendiri atau perekrut pemilik lowongan.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const app = await prisma.application.findUnique({ where: { id: (await params).id }, include: { job: true } });
  if (!app) return new Response("Not found", { status: 404 });
  const allowed = app.userId === user.id || (user.role === "EMPLOYER" && user.company?.id === app.job.companyId);
  if (!allowed) return new Response("Forbidden", { status: 403 });

  try {
    const file = await readFile(path.join(process.cwd(), "storage", "cv", path.basename(app.cvFile)));
    if (user.role === "EMPLOYER" && app.status === "Terkirim")
      await prisma.application.update({ where: { id: app.id }, data: { status: "Dilihat" } });
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": TYPES[path.extname(app.cvFile)] ?? "application/octet-stream",
        "Content-Disposition": `inline; filename="${encodeURIComponent(app.cvName)}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("File CV tidak ditemukan", { status: 404 });
  }
}
