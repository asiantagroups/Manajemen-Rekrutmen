"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, destroySession, isAdminEmail, type Role } from "@/lib/auth";
import { slugify } from "@/lib/data";

export type FormState = { error?: string } | undefined;

const safeNext = (n: FormDataEntryValue | null) => {
  const s = typeof n === "string" ? n : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "";
};

const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter"),
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
  role: z.enum(["CANDIDATE", "EMPLOYER"]),
  companyName: z.string().trim().optional(),
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, password, role, companyName } = parsed.data;
  if (role === "EMPLOYER" && (!companyName || companyName.length < 2)) return { error: "Nama perusahaan wajib diisi" };

  if (await prisma.user.findUnique({ where: { email } })) return { error: "Email sudah terdaftar. Silakan masuk." };

  const passwordHash = await bcrypt.hash(password, 10);
  const finalRole = role === "CANDIDATE" && isAdminEmail(email) ? "ADMIN" : role;
  const user = await prisma.user.create({ data: { name, email, passwordHash, role: finalRole } });

  if (role === "EMPLOYER") {
    let id = slugify(companyName!) || "perusahaan";
    if (await prisma.company.findUnique({ where: { id } })) id = `${id}-${user.id.slice(-5)}`;
    const palette = ["#4f46e5", "#0891b2", "#16a34a", "#db2777", "#b45309", "#1e40af", "#7c3aed"];
    await prisma.company.create({
      data: {
        id,
        name: companyName!,
        industry: "-",
        size: "-",
        location: "-",
        website: "",
        color: palette[Math.floor(Math.random() * palette.length)],
        about: "",
        benefits: "[]",
        ownerId: user.id,
      },
    });
  }

  await createSession(user.id, finalRole as Role);
  redirect(safeNext(fd.get("next")) || (finalRole === "ADMIN" ? "/admin" : finalRole === "EMPLOYER" ? "/rekruter" : "/lowongan"));
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return { error: "Email atau kata sandi salah" };
  if (user.blocked) return { error: "Akun ini diblokir. Hubungi admin HRD Recruitment." };
  let role = user.role as Role;
  if (role !== "ADMIN" && isAdminEmail(user.email) && role !== "EMPLOYER") {
    await prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
    role = "ADMIN";
  }
  await createSession(user.id, role);
  redirect(safeNext(fd.get("next")) || (role === "ADMIN" ? "/admin" : role === "EMPLOYER" ? "/rekruter" : "/lowongan"));
}

export async function logout() {
  await destroySession();
  redirect("/");
}
