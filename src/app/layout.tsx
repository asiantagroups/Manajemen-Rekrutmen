import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "HRD Recruitment — Temukan Pekerjaan Impianmu",
  description: "Platform rekrutmen untuk pencari kerja dan perusahaan di Indonesia.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  return (
    <html lang="id">
      <body className="antialiased min-h-screen flex flex-col font-sans">
        <Navbar user={user ? { name: user.name, role: user.role } : null} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
