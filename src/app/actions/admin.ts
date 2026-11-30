"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { deleteCv } from "@/lib/cv-storage";
import { notify } from "@/lib/notify";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Tidak diizinkan");
  return user;
}

const refresh = () => revalidatePath("/admin", "layout");

export async function setUserBlocked(userId: string, blocked: boolean) {
  const admin = await requireAdmin();
  if (userId === admin.id) throw new Error("Tidak bisa memblokir akun sendiri");
  await prisma.user.update({ where: { id: userId }, data: { blocked } });
  refresh();
}

export async function deleteUser(userId: string) {
  const admin = await requireAdmin();
  if (userId === admin.id) throw new Error("Tidak bisa menghapus akun sendiri");
  const u = await prisma.user.findUnique({
    where: { id: userId },
    include: { applications: { select: { cvFile: true } }, company: { include: { jobs: { include: { applications: { select: { cvFile: true } } } } } } },
  });
  if (!u) return;
  if (u.role === "ADMIN") throw new Error("Akun admin tidak bisa dihapus dari sini");
  // Kumpulkan semua file CV yang ikut terhapus (lamaran milik user + lamaran ke lowongan perusahaannya).
  const files = [
    ...u.applications.map((a) => a.cvFile),
    ...(u.company?.jobs.flatMap((j) => j.applications.map((a) => a.cvFile)) ?? []),
    ...(u.cvFile ? [u.cvFile] : []),
  ];
  if (u.company) await prisma.company.delete({ where: { id: u.company.id } });
  await prisma.user.delete({ where: { id: userId } });
  await Promise.all(files.map(deleteCv));
  refresh();
  revalidatePath("/lowongan");
}

export async function setCompanyVerified(companyId: string, verified: boolean) {
  await requireAdmin();
  const c = await prisma.company.update({ where: { id: companyId }, data: { verified } });
  if (verified) await notify(c.ownerId, "Perusahaan terverifikasi ✓", `${c.name} kini memiliki lencana terverifikasi.`, `/perusahaan/${c.id}`);
  refresh();
  revalidatePath(`/perusahaan/${companyId}`);
  revalidatePath("/perusahaan");
}

export async function setJobStatusAdmin(jobId: string, status: "OPEN" | "CLOSED") {
  await requireAdmin();
  const job = await prisma.job.update({ where: { id: jobId }, data: { status }, include: { company: true } });
  if (status === "CLOSED")
    await notify(job.company.ownerId, "Lowongan ditutup oleh admin", `Lowongan "${job.title}" ditutup oleh admin HRD Recruitment.`, `/rekruter/lowongan/${job.id}`);
  refresh();
  revalidatePath("/lowongan");
  revalidatePath(`/lowongan/${jobId}`);
}

export async function deleteJob(jobId: string) {
  await requireAdmin();
  const job = await prisma.job.findUnique({ where: { id: jobId }, include: { applications: { select: { cvFile: true } }, company: true } });
  if (!job) return;
  await prisma.job.delete({ where: { id: jobId } });
  await Promise.all(job.applications.map((a) => deleteCv(a.cvFile)));
  await notify(job.company.ownerId, "Lowongan dihapus oleh admin", `Lowongan "${job.title}" dihapus karena melanggar ketentuan.`, "/rekruter");
  refresh();
  revalidatePath("/lowongan");
}
