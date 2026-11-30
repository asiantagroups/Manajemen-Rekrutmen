import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/data";
import { setCompanyVerified } from "@/app/actions/admin";
import CompanyLogo from "@/components/CompanyLogo";
import { ActionButton } from "../Buttons";
import Search, { selectCls } from "../Search";

export const metadata = { title: "Perusahaan — Admin" };

export default async function AdminCompanies({ searchParams }: { searchParams: Promise<{ q?: string; verifikasi?: string }> }) {
  const { q = "", verifikasi = "" } = await searchParams;
  const where: Prisma.CompanyWhereInput = {
    ...(q && { name: { contains: q, mode: "insensitive" } }),
    ...(verifikasi === "sudah" && { verified: true }),
    ...(verifikasi === "belum" && { verified: false }),
  };
  const companies = await prisma.company.findMany({
    where, orderBy: { createdAt: "desc" }, take: 100,
    include: { owner: { select: { name: true, email: true } }, _count: { select: { jobs: true } } },
  });

  return (
    <div>
      <Search q={q} placeholder="Cari nama perusahaan">
        <select name="verifikasi" defaultValue={verifikasi} className={selectCls}>
          <option value="">Semua</option>
          <option value="belum">Belum diverifikasi</option>
          <option value="sudah">Terverifikasi</option>
        </select>
      </Search>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr><th className="px-4 py-3 font-medium">Perusahaan</th><th className="px-4 py-3 font-medium">Pemilik akun</th><th className="px-4 py-3 font-medium">Lowongan</th><th className="px-4 py-3 font-medium">Terdaftar</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody>
            {companies.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">Tidak ada perusahaan.</td></tr>}
            {companies.map((c) => (
              <tr key={c.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <CompanyLogo company={c} size={36} />
                    <div>
                      <Link href={`/perusahaan/${c.id}`} className="font-semibold hover:text-brand-600">{c.name}</Link>
                      {c.verified && <span className="ml-1 text-brand-600" title="Terverifikasi">✓</span>}
                      <div className="text-xs text-slate-500">{c.industry} · {c.location}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{c.owner ? <>{c.owner.name}<div className="text-xs text-slate-400">{c.owner.email}</div></> : <span className="text-slate-400">Data contoh</span>}</td>
                <td className="px-4 py-3"><Link href={`/admin/lowongan?perusahaan=${c.id}`} className="text-brand-600 hover:underline">{c._count.jobs}</Link></td>
                <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDate(c.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  {c.verified ? (
                    <ActionButton action={setCompanyVerified.bind(null, c.id, false)} label="Cabut verifikasi" confirmText={`Cabut lencana verifikasi ${c.name}?`} />
                  ) : (
                    <ActionButton action={setCompanyVerified.bind(null, c.id, true)} label="✓ Verifikasi" variant="primary" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-400">Untuk menghapus perusahaan, hapus akun perekrut pemiliknya di menu Pengguna.</p>
    </div>
  );
}
