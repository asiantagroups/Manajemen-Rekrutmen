"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { applicationStatuses, categories, jobTypes, levels, locations, workModes } from "@/lib/data";

export type JobFormState = { error?: string } | undefined;

const lines = (s: string) => s.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);

const jobSchema = z
  .object({
    title: z.string().trim().min(3, "Judul posisi minimal 3 karakter"),
    category: z.enum(categories.map((c) => c.name) as [string, ...string[]]),
    location: z.enum(locations as [string, ...string[]]),
    type: z.enum(jobTypes as [string, ...string[]]),
    mode: z.enum(workModes as [string, ...string[]]),
    level: z.enum(levels as [string, ...string[]]),
    salaryMin: z.coerce.number().int().min(0),
    salaryMax: z.coerce.number().int().min(0),
    showSalary: z.string().optional(),
    skills: z.string().default(""),
    description: z.string().trim().min(20, "Deskripsi minimal 20 karakter"),
    responsibilities: z.string().default(""),
    requirements: z.string().default(""),
    education: z.string().trim().min(1, "Pendidikan wajib diisi"),
    experience: z.string().trim().min(1, "Pengalaman wajib diisi"),
  })
  .refine((d) => d.salaryMax >= d.salaryMin, { message: "Gaji maksimum harus ≥ gaji minimum" });

async function requireEmployer() {
  const user = await getCurrentUser();
  if (!user || user.role !== "EMPLOYER" || !user.company) throw new Error("Tidak diizinkan");
  return user as typeof user & { company: { id: string; name: string } };
}

export async function createJob(_: JobFormState, fd: FormData): Promise<JobFormState> {
  const user = await requireEmployer();
  const parsed = jobSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const job = await prisma.job.create({
    data: {
      ...d,
      showSalary: d.showSalary === "on",
      skills: JSON.stringify(d.skills.split(",").map((s) => s.trim()).filter(Boolean)),
      responsibilities: JSON.stringify(lines(d.responsibilities)),
      requirements: JSON.stringify(lines(d.requirements)),
      companyId: user.company.id,
    },
  });
  revalidatePath("/");
  revalidatePath("/lowongan");
  redirect(`/rekruter/lowongan/${job.id}`);
}

export async function setJobStatus(jobId: string, status: "OPEN" | "CLOSED") {
  const user = await requireEmployer();
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.companyId !== user.company.id) throw new Error("Tidak diizinkan");
  await prisma.job.update({ where: { id: jobId }, data: { status } });
  revalidatePath("/rekruter");
  revalidatePath(`/rekruter/lowongan/${jobId}`);
  revalidatePath("/lowongan");
}

export async function setApplicationStatus(applicationId: string, status: string) {
  const user = await requireEmployer();
  if (!(applicationStatuses as readonly string[]).includes(status)) throw new Error("Status tidak valid");
  const app = await prisma.application.findUnique({ where: { id: applicationId }, include: { job: true } });
  if (!app || app.job.companyId !== user.company.id) throw new Error("Tidak diizinkan");
  if (app.status === status) return;
  await prisma.application.update({ where: { id: applicationId }, data: { status } });
  const msg: Record<string, string> = {
    Dilihat: "Lamaranmu sudah dilihat oleh perekrut.",
    Interview: "Selamat! Kamu diundang ke tahap interview.",
    Diterima: "Selamat! Lamaranmu diterima. 🎉",
    Ditolak: "Maaf, lamaranmu belum berhasil kali ini. Tetap semangat!",
    Terkirim: "Status lamaranmu dikembalikan ke Terkirim.",
  };
  await notify(app.userId, `${app.job.title}: ${status}`, msg[status], "/lamaran");
  revalidatePath(`/rekruter/lowongan/${app.jobId}`);
  revalidatePath(`/rekruter/pelamar/${applicationId}`);
  revalidatePath("/lamaran");
}

async function ownApplication(applicationId: string) {
  const user = await requireEmployer();
  const app = await prisma.application.findUnique({ where: { id: applicationId }, include: { job: true } });
  if (!app || app.job.companyId !== user.company.id) throw new Error("Tidak diizinkan");
  return app;
}

export async function saveNote(applicationId: string, note: string) {
  await ownApplication(applicationId);
  await prisma.application.update({ where: { id: applicationId }, data: { note: note.slice(0, 5000) } });
  revalidatePath(`/rekruter/pelamar/${applicationId}`);
}

export type InterviewState = { error?: string; ok?: boolean } | undefined;

export async function scheduleInterview(_: InterviewState, fd: FormData): Promise<InterviewState> {
  const id = String(fd.get("applicationId") ?? "");
  const app = await ownApplication(id);
  const when = String(fd.get("interviewAt") ?? "");
  const info = String(fd.get("interviewInfo") ?? "").trim().slice(0, 500);
  // Input datetime-local tanpa zona waktu: diperlakukan sebagai WIB (UTC+7).
  const date = new Date(`${when}:00+07:00`);
  if (!when || isNaN(date.getTime())) return { error: "Tanggal & jam interview tidak valid" };
  if (!info) return { error: "Isi lokasi atau link meeting" };
  await prisma.application.update({ where: { id }, data: { interviewAt: date, interviewInfo: info, status: "Interview" } });
  const label = date.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "full", timeStyle: "short" });
  await notify(app.userId, `Undangan interview: ${app.job.title}`, `${label} WIB · ${info}`, "/lamaran");
  revalidatePath(`/rekruter/pelamar/${id}`);
  revalidatePath(`/rekruter/lowongan/${app.jobId}`);
  revalidatePath("/lamaran");
  return { ok: true };
}

const companySchema = z.object({
  name: z.string().trim().min(2),
  industry: z.string().trim().min(1),
  size: z.string().trim().min(1),
  location: z.string().trim().min(1),
  website: z.string().trim().default(""),
  about: z.string().trim().default(""),
  benefits: z.string().default(""),
});

export async function updateCompany(_: JobFormState, fd: FormData): Promise<JobFormState> {
  const user = await requireEmployer();
  const parsed = companySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Lengkapi nama, industri, ukuran, dan lokasi perusahaan" };
  const d = parsed.data;
  await prisma.company.update({
    where: { id: user.company.id },
    data: { ...d, benefits: JSON.stringify(lines(d.benefits)) },
  });
  revalidatePath(`/perusahaan/${user.company.id}`);
  revalidatePath("/rekruter");
  return {};
}
