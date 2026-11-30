"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/lowongan", label: "Cari Lowongan" },
  { href: "/perusahaan", label: "Perusahaan" },
  { href: "/lamaran", label: "Lamaran Saya" },
];

export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <nav className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-900">
          <span className="grid place-items-center w-8 h-8 rounded-lg bg-brand-600 text-white text-sm">R</span>
          Rekrutin
        </Link>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={path.startsWith(l.href) ? "text-brand-600" : "text-slate-600 hover:text-slate-900"}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-3 text-sm font-medium">
          <Link href="/rekruter" className="text-slate-600 hover:text-slate-900">
            Untuk Perekrut
          </Link>
          <Link href="/masuk" className="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700">
            Masuk / Daftar
          </Link>
        </div>
        <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </nav>
      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-3 text-sm font-medium">
          {[...links, { href: "/rekruter", label: "Untuk Perekrut" }, { href: "/masuk", label: "Masuk / Daftar" }].map(
            (l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-slate-700">
                {l.label}
              </Link>
            )
          )}
        </div>
      )}
    </header>
  );
}
