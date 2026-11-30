"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/actions/auth";
import BrandLogo from "./BrandLogo";

type NavUser = { name: string; role: string } | null;

export default function Navbar({ user, unread = 0 }: { user: NavUser; unread?: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const isEmployer = user?.role === "EMPLOYER";
  const isAdmin = user?.role === "ADMIN";
  const links = isAdmin
    ? [
        { href: "/admin", label: "Panel Admin" },
        { href: "/lowongan", label: "Lihat Situs" },
      ]
    : isEmployer
    ? [
        { href: "/rekruter", label: "Dashboard" },
        { href: "/rekruter/lowongan/baru", label: "Pasang Lowongan" },
        { href: "/rekruter/perusahaan", label: "Profil Perusahaan" },
      ]
    : [
        { href: "/lowongan", label: "Cari Lowongan" },
        { href: "/perusahaan", label: "Perusahaan" },
        { href: "/lamaran", label: "Lamaran Saya" },
        ...(user ? [{ href: "/profil", label: "Profil" }] : []),
      ];
  const active = (href: string) => (href === "/rekruter" ? path === href : path.startsWith(href));
  const home = isAdmin ? "/admin" : isEmployer ? "/rekruter" : "/";

  const right = user ? (
    <>
      <Link href="/notifikasi" aria-label="Notifikasi" className="relative p-2 rounded-lg hover:bg-slate-100">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[11px] font-bold grid place-items-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Link>
      <span className="text-slate-600">
        Hai, <span className="font-semibold text-slate-900">{user.name.split(" ")[0]}</span>
      </span>
      <form action={logout}>
        <button className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">Keluar</button>
      </form>
    </>
  ) : (
    <>
      <Link href="/rekruter" className="text-slate-600 hover:text-slate-900">Untuk Perekrut</Link>
      <Link href="/masuk" className="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700">Masuk / Daftar</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <nav className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
        <Link href={home} aria-label="Beranda">
          <BrandLogo size={40} subtitle={isAdmin ? "Admin" : isEmployer ? "Perekrut" : undefined} />
        </Link>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={active(l.href) ? "text-brand-600" : "text-slate-600 hover:text-slate-900"}>
              {l.label}
            </Link>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-3 text-sm font-medium">{right}</div>
        <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </nav>
      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-3 text-sm font-medium" onClick={() => setOpen(false)}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-slate-700">{l.label}</Link>
          ))}
          <div className="flex items-center gap-3 pt-2 border-t border-slate-100">{right}</div>
        </div>
      )}
    </header>
  );
}
