"use server";
import path from "path";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { deleteCv, readCv, saveCv } from "@/lib/cv-storage";
import { CV_TYPES as ALLOWED, MAX_CV } from "@/lib/cv-rules";
import { notify } from "@/lib/notify";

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

  // CV: pakai CV tersimpan di profil (lamar cepat) atau unggah baru.
  const profile = await prisma.user.findUnique({ where: { id: user.id }, select: { cvFile: true, cvName: true } });
  let cvFile: string, cvName: string;
  if (fd.get("useSavedCv") === "1" && profile?.cvFile && profile.cvName) {
    const bytes = await readCv(profile.cvFile);
    if (!bytes) return { error: "CV tersimpan tidak ditemukan. Silakan unggah ulang." };
    const ext = path.extname(profile.cvName).toLowerCase();
    cvFile = await saveCv(Buffer.from(bytes), ext, ALLOWED[ext] ?? "application/octet-stream");
    cvName = profile.cvName;
  } else {
    const cv = fd.get("cv");
    if (!(cv instanceof File) || cv.size === 0) return { error: "CV wajib diunggah" };
    if (cv.size > MAX_CV) return { error: "Ukuran CV maksimal 5MB" };
    const ext = path.extname(cv.name).toLowerCase();
    if (!ALLOWED[ext]) return { error: "Format CV harus PDF, DOC, atau DOCX" };
    const buf = Buffer.from(await cv.arrayBuffer());
    cvFile = await saveCv(buf, ext, ALLOWED[ext]);
    cvName = cv.name.slice(0, 200);
    // CV pertama otomatis disimpan ke profil untuk lamar cepat berikutnya.
    if (!profile?.cvFile) {
      const profileKey = await saveCv(buf, ext, ALLOWED[ext]);
      await prisma.user.update({ where: { id: user.id }, data: { cvFile: profileKey, cvName } });
    }
  }

  const app = await prisma.application.create({
    data: { ...data, jobId, userId: user.id, cvFile, cvName },
    include: { job: { include: { company: { select: { ownerId: true } } } } },
  });
  if (!user.phone) await prisma.user.update({ where: { id: user.id }, data: { phone: data.phone } });
  await notify(app.job.company.ownerId, "Pelamar baru", `${data.name} melamar posisi ${app.job.title}.`, `/rekruter/pelamar/${app.id}`);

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
  await deleteCv(app.cvFile);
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
