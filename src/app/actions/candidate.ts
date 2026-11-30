"use server";
import { randomUUID } from "crypto";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const CV_DIR = path.join(process.cwd(), "storage", "cv");
const MAX_CV = 5 * 1024 * 1024;
const ALLOWED = { ".pdf": "application/pdf", ".doc": "application/msword", ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document" } as Record<string, string>;

export type ApplyState = { error?: string; ok?: boolean } | undefined;

const schema = z.object({
  jobId: z.string().min(1),
  name: z.string().trim().min(2, "Nama wajib diisi"),
  email: z.string().trim().email("Format email tidak valid"),
  phone: z.string().trim().regex(/^[0-9+\-\s]{8,20}$/, "Nomor HP tidak valid"),
  coverLetter: z.string().max(5000).optional().default(""),
});

export async function applyToJob(_: ApplyState, fd: FormData): Promise<ApplyState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Silakan masuk terlebih dahulu" };
  if (user.role !== "CANDIDATE") return { error: "Hanya akun pencari kerja yang dapat melamar" };

  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { jobId, ...data } = parsed.data;

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.status !== "OPEN") return { error: "Lowongan sudah ditutup" };
  if (await prisma.application.findUnique({ where: { jobId_userId: { jobId, userId: user.id } } }))
    return { error: "Kamu sudah melamar lowongan ini" };

  const cv = fd.get("cv");
  if (!(cv instanceof File) || cv.size === 0) return { error: "CV wajib diunggah" };
  if (cv.size > MAX_CV) return { error: "Ukuran CV maksimal 5MB" };
  const ext = path.extname(cv.name).toLowerCase();
  if (!ALLOWED[ext]) return { error: "Format CV harus PDF, DOC, atau DOCX" };

  await mkdir(CV_DIR, { recursive: true });
  const cvFile = `${randomUUID()}${ext}`;
  await writeFile(path.join(CV_DIR, cvFile), Buffer.from(await cv.arrayBuffer()));

  await prisma.application.create({
    data: { ...data, jobId, userId: user.id, cvFile, cvName: cv.name.slice(0, 200) },
  });
  if (!user.phone) await prisma.user.update({ where: { id: user.id }, data: { phone: data.phone } });

  revalidatePath(`/lowongan/${jobId}`);
  revalidatePath("/lamaran");
  return { ok: true };
}

export async function withdrawApplication(applicationId: string) {
  const user = await getCurrentUser();
  if (!user) return;
  const app = await prisma.application.findUnique({ where: { id: applicationId } });
  if (!app || app.userId !== user.id) return;
  await prisma.application.delete({ where: { id: app.id } });
  await unlink(path.join(CV_DIR, app.cvFile)).catch(() => {});
  revalidatePath("/lamaran");
}

export async function toggleSaveJob(jobId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CANDIDATE") return { error: "login" as const };
  const key = { userId_jobId: { userId: user.id, jobId } };
  const existing = await prisma.savedJob.findUnique({ where: key });
  if (existing) await prisma.savedJob.delete({ where: key });
  else await prisma.savedJob.create({ data: { userId: user.id, jobId } });
  revalidatePath("/lamaran");
  return { saved: !existing };
}
