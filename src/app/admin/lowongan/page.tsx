import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/data";
import { deleteJob, setJobStatusAdmin } from "@/app/actions/admin";
import { ActionButton } from "../Buttons";
import Search, { selectCls } from "../Search";

export const metadata = { title: "Lowongan — Admin" };

export default async function AdminJobs({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; perusahaan?: string }> }) {
  const { q = "", status = "", perusahaan = "" } = await searchParams;
  const where: Prisma.JobWhereInput = {
    ...(q && { OR: [{ title: { contains: q, mode: "insensitive" } }, { company: { name: { contains: q, mode: "insensitive" } } }] }),
    ...(status && { status }),
    ...(perusahaan && { companyId: perusahaan }),
  };
  const jobs = await prisma.job.findMany({
    where, orderBy: { createdAt: "desc" }, take: 100,
    include: { company: { select: { name: true, verified: true } }, _count: { select: { applications: true } } },
  });

  return (
    <div>
      <Search q={q} placeholder="Cari posisi atau perusahaan">
        {perusahaan && <input type="hidden" name="perusahaan" value={perusahaan} />}
        <select name="status" defaultValue={status} className={selectCls}>
          <option value="">Semua status</option>
          <option value="OPEN">Aktif</option>
          <option value="CLOSED">Ditutup</option>
        </select>
      </Search>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr><th className="px-4 py-3 font-medium">Posisi</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Pelamar</th><th className="px-4 py-3 font-medium">Dibuat</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody>
            {jobs.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">Tidak ada lowongan.</td></tr>}
            {jobs.map((j) => (
              <tr key={j.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <Link href={`/lowongan/${j.id}`} className="font-semibold hover:text-brand-600">{j.title}</Link>
                  <div className="text-xs text-slate-500">{j.company.name}{j.company.verified && " ✓"} · {j.location} · {j.type}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${j.status === "OPEN" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{j.status === "OPEN" ? "Aktif" : "Ditutup"}</span>
                </td>
                <td className="px-4 py-3">{j._count.applications}</td>
                <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDate(j.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 justify-end">
                    {j.status === "OPEN" ? (
                      <ActionButton action={setJobStatusAdmin.bind(null, j.id, "CLOSED")} label="Tutup" confirmText={`Tutup lowongan "${j.title}"? Perekrut akan diberi notifikasi.`} />
                    ) : (
                      <ActionButton action={setJobStatusAdmin.bind(null, j.id, "OPEN")} label="Buka" />
                    )}
                    <ActionButton action={deleteJob.bind(null, j.id)} label="Hapus" variant="danger"
                      confirmText={`Hapus lowongan "${j.title}" beserta ${j._count.applications} lamarannya secara permanen?`} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
