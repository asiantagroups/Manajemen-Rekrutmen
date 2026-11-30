"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/pengguna", label: "Pengguna" },
  { href: "/admin/perusahaan", label: "Perusahaan" },
  { href: "/admin/lowongan", label: "Lowongan" },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 text-sm font-medium overflow-x-auto">
      {items.map((i) => {
        const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} className={`px-4 py-1.5 rounded-lg whitespace-nowrap ${active ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
