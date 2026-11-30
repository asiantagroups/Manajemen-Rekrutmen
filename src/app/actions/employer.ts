"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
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
  await prisma.application.update({ where: { id: applicationId }, data: { status } });
  revalidatePath(`/rekruter/lowongan/${app.jobId}`);
  revalidatePath("/lamaran");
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
