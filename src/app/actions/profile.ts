"use server";
import path from "path";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { deleteCv, saveCv } from "@/lib/cv-storage";
import { CV_TYPES, MAX_CV } from "@/lib/cv-rules";

export type ProfileState = { error?: string; ok?: boolean } | undefined;

async function requireCandidate() {
  const user = await getCurrentUser();
  if (!user || user.role !== "CANDIDATE") throw new Error("Tidak diizinkan");
  return user;
}

const basicSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter"),
  phone: z.string().trim().max(20).default(""),
  headline: z.string().trim().max(120).default(""),
  location: z.string().trim().max(80).default(""),
  about: z.string().trim().max(3000).default(""),
  skills: z.string().default(""),
});

export async function updateProfile(_: ProfileState, fd: FormData): Promise<ProfileState> {
  const user = await requireCandidate();
  const parsed = basicSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { skills, phone, ...d } = parsed.data;
  const list = [...new Set(skills.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, 30);
  await prisma.user.update({ where: { id: user.id }, data: { ...d, phone: phone || null, skills: JSON.stringify(list) } });
  revalidatePath("/profil");
  return { ok: true };
}

const month = z.string().regex(/^\d{4}-\d{2}$/, "Format bulan tidak valid");
const expSchema = z.object({
  title: z.string().trim().min(2, "Jabatan wajib diisi"),
  company: z.string().trim().min(2, "Nama perusahaan wajib diisi"),
  startDate: month,
  endDate: z.union([month, z.literal("")]).default(""),
  description: z.string().trim().max(2000).default(""),
});

export async function addExperience(_: ProfileState, fd: FormData): Promise<ProfileState> {
  const user = await requireCandidate();
  const parsed = expSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (d.endDate && d.endDate < d.startDate) return { error: "Tanggal selesai harus setelah tanggal mulai" };
  await prisma.experience.create({ data: { ...d, endDate: d.endDate || null, userId: user.id } });
  revalidatePath("/profil");
  return { ok: true };
}

const year = z.coerce.number().int().min(1960).max(2100);
const eduSchema = z.object({
  school: z.string().trim().min(2, "Nama sekolah/kampus wajib diisi"),
  degree: z.string().trim().min(1),
  field: z.string().trim().max(120).default(""),
  startYear: year,
  endYear: z.union([year, z.literal("")]).default(""),
});

export async function addEducation(_: ProfileState, fd: FormData): Promise<ProfileState> {
  const user = await requireCandidate();
  const parsed = eduSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const endYear = d.endYear === "" ? null : d.endYear;
  if (endYear && endYear < d.startYear) return { error: "Tahun lulus harus setelah tahun masuk" };
  await prisma.education.create({ data: { ...d, endYear, userId: user.id } });
  revalidatePath("/profil");
  return { ok: true };
}

export async function deleteExperience(id: string) {
  const user = await requireCandidate();
  await prisma.experience.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/profil");
}

export async function deleteEducation(id: string) {
  const user = await requireCandidate();
  await prisma.education.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/profil");
}

export async function uploadProfileCv(_: ProfileState, fd: FormData): Promise<ProfileState> {
  const user = await requireCandidate();
  const cv = fd.get("cv");
  if (!(cv instanceof File) || cv.size === 0) return { error: "Pilih file CV" };
  if (cv.size > MAX_CV) return { error: "Ukuran CV maksimal 5MB" };
  const ext = path.extname(cv.name).toLowerCase();
  if (!CV_TYPES[ext]) return { error: "Format CV harus PDF, DOC, atau DOCX" };
  const key = await saveCv(Buffer.from(await cv.arrayBuffer()), ext, CV_TYPES[ext]);
  const old = await prisma.user.findUnique({ where: { id: user.id }, select: { cvFile: true } });
  await prisma.user.update({ where: { id: user.id }, data: { cvFile: key, cvName: cv.name.slice(0, 200) } });
  if (old?.cvFile) await deleteCv(old.cvFile);
  revalidatePath("/profil");
  return { ok: true };
}
