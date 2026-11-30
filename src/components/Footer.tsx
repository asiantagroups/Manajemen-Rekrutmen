import Link from "next/link";
import BrandLogo from "./BrandLogo";
import { brand } from "@/lib/brand";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-8 sm:grid-cols-2 md:grid-cols-4 text-sm">
        <div>
          <BrandLogo size={28} dark />
          <p className="mt-3 text-slate-400">Menghubungkan talenta terbaik dengan perusahaan di seluruh Indonesia.</p>
          <a href={brand.instagram} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-slate-300 hover:text-white">
            📷 @hrdrecruitment
          </a>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">Pencari Kerja</h4>
          <ul className="space-y-2">
            <li><Link href="/lowongan" className="hover:text-white">Cari Lowongan</Link></li>
            <li><Link href="/perusahaan" className="hover:text-white">Jelajahi Perusahaan</Link></li>
            <li><Link href="/lamaran" className="hover:text-white">Lamaran Saya</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">Perekrut</h4>
          <ul className="space-y-2">
            <li><Link href="/rekruter/lowongan/baru" className="hover:text-white">Pasang Lowongan</Link></li>
            <li><Link href="/masuk?peran=perekrut" className="hover:text-white">Daftar Perekrut</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">{brand.name}</h4>
          <ul className="space-y-2">
            <li>Tentang Kami</li>
            <li>Kebijakan Privasi</li>
            <li>Syarat & Ketentuan</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {brand.name}. Semua hak dilindungi.
      </div>
    </footer>
  );
}
