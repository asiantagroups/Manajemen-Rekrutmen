import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./db";

const COOKIE = "hrd_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET belum diatur (minimal 16 karakter)");
  return new TextEncoder().encode(s);
}

export type Role = "CANDIDATE" | "EMPLOYER" | "ADMIN";

/** Email yang otomatis dijadikan admin saat masuk/daftar (env ADMIN_EMAILS, dipisah koma). */
export function isAdminEmail(email: string) {
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());
}

export async function createSession(userId: string, role: Role) {
  const token = await new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getCurrentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, phone: true, role: true, blocked: true, company: { select: { id: true, name: true } } },
    });
    // Akun yang diblokir admin langsung kehilangan akses.
    return user && !user.blocked ? user : null;
  } catch {
    return null;
  }
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export async function requireUser(role?: Role, next?: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/masuk${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  if (role && user.role !== role) redirect(user.role === "ADMIN" ? "/admin" : user.role === "EMPLOYER" ? "/rekruter" : "/");
  return user;
}
