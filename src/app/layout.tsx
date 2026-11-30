import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "HRD Recruitment — Temukan Pekerjaan Impianmu",
  description: "Platform rekrutmen untuk pencari kerja dan perusahaan di Indonesia.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  const unread = user ? await prisma.notification.count({ where: { userId: user.id, read: false } }) : 0;
  return (
    <html lang="id">
      <body className="antialiased min-h-screen flex flex-col font-sans">
        <Navbar user={user ? { name: user.name, role: user.role } : null} unread={unread} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
