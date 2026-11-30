import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/data";

export const metadata = { title: "Perekrut — HRD Recruitment" };
export const dynamic = "force-dynamic";

export default async function RekruterPage() {
  const user = await getCurrentUser();
  if (user?.role === "EMPLOYER" && user.company) return <Dashboard companyId={user.company.id} companyName={user.company.name} />;
  return <Landing />;
}

async function Dashboard({ companyId, companyName }: { companyId: string; companyName: string }) {
  const jobs = await prisma.job.findMany({
    where: { companyId },
    include: { applications: { select: { status: true } } },
    orderBy: { createdAt: "desc" },
  });
  const all = jobs.flatMap((j) => j.applications);
  const stats = [
    ["Lowongan aktif", jobs.filter((j) => j.status === "OPEN").length],
    ["Total pelamar", all.length],
    ["Belum ditinjau", all.filter((a) => a.status === "Terkirim").length],
    ["Tahap interview", all.filter((a) => a.status === "Interview").length],
  ] as const;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Dashboard perekrut</p>
          <h1 className="text-3xl font-bold">{companyName}</h1>
        </div>
        <Link href="/rekruter/lowongan/baru" className="px-5 py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">+ Pasang Lowongan</Link>
      </div>

      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(([l, n]) => (
          <div key={l} className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="text-3xl font-bold text-brand-600">{n}</div>
            <div className="text-sm text-slate-500">{l}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Posisi</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Pelamar</th>
              <th className="px-5 py-3 font-medium">Baru</th>
              <th className="px-5 py-3 font-medium">Dibuat</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-500">Belum ada lowongan. Pasang lowongan pertamamu!</td></tr>
            )}
            {jobs.map((j) => (
              <tr key={j.id} className="border-t border-slate-100">
                <td className="px-5 py-3">
                  <div className="font-semibold">{j.title}</div>
                  <div className="text-xs text-slate-500">{j.location} · {j.type}</div>
                </td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${j.status === "OPEN" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    {j.status === "OPEN" ? "Aktif" : "Ditutup"}
                  </span>
                </td>
                <td className="px-5 py-3">{j.applications.length}</td>
                <td className="px-5 py-3">{j.applications.filter((a) => a.status === "Terkirim").length}</td>
                <td className="px-5 py-3 text-slate-500">{formatDate(j.createdAt)}</td>
                <td className="px-5 py-3 text-right">
                  <Link href={`/rekruter/lowongan/${j.id}`} className="font-semibold text-brand-600 hover:underline">Kelola →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Landing() {
  return (
    <section className="bg-slate-900 text-white">
      <div className="mx-auto max-w-6xl px-4 py-20 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-amber-300 font-semibold">HRD Recruitment untuk Perekrut</p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight">Rekrut talenta terbaik, lebih cepat & hemat.</h1>
          <p className="mt-4 text-slate-300">Pasang lowongan, saring kandidat, dan kelola proses rekrutmen dalam satu dashboard.</p>
          <div className="mt-6 flex gap-3">
            <Link href="/masuk?peran=perekrut" className="px-6 py-3 rounded-xl bg-accent text-slate-900 font-semibold">Mulai Gratis</Link>
            <Link href="/masuk?next=/rekruter" className="px-6 py-3 rounded-xl border border-white/20 font-semibold">Masuk</Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            ["⚡", "Tayang instan", "Lowongan langsung tampil ke ribuan kandidat."],
            ["🎯", "Kandidat relevan", "Saring pelamar berdasarkan status & CV."],
            ["📊", "Dashboard pelamar", "Pindahkan kandidat antar tahap rekrutmen."],
            ["🔒", "CV aman", "CV hanya bisa diakses oleh perekrut terkait."],
          ].map(([i, t, d]) => (
            <div key={t} className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <div className="text-2xl">{i}</div>
              <div className="mt-2 font-semibold">{t}</div>
              <div className="text-sm text-slate-400">{d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
