import Link from "next/link";
import { prisma } from "@/lib/db";
import { applicationStatuses, timeAgo } from "@/lib/data";

export const metadata = { title: "Admin — HRD Recruitment" };

export default async function AdminHome() {
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  const [roles, companies, unverified, jobsOpen, jobsClosed, apps, newUsers, newApps, recentUsers, recentJobs] = await Promise.all([
    prisma.user.groupBy({ by: ["role"], _count: true }),
    prisma.company.count(),
    prisma.company.count({ where: { verified: false } }),
    prisma.job.count({ where: { status: "OPEN" } }),
    prisma.job.count({ where: { status: "CLOSED" } }),
    prisma.application.groupBy({ by: ["status"], _count: true }),
    prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.application.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, name: true, email: true, role: true, createdAt: true } }),
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { company: { select: { name: true } } } }),
  ]);
  const role = (r: string) => roles.find((x) => x.role === r)?._count ?? 0;
  const totalApps = apps.reduce((n, a) => n + a._count, 0);
  const appCount = (s: string) => apps.find((a) => a.status === s)?._count ?? 0;

  const stats = [
    ["Pencari kerja", role("CANDIDATE"), "/admin/pengguna?peran=CANDIDATE"],
    ["Perekrut", role("EMPLOYER"), "/admin/pengguna?peran=EMPLOYER"],
    ["Perusahaan", companies, "/admin/perusahaan"],
    ["Lowongan aktif", jobsOpen, "/admin/lowongan?status=OPEN"],
    ["Lowongan ditutup", jobsClosed, "/admin/lowongan?status=CLOSED"],
    ["Total lamaran", totalApps, null],
  ] as const;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map(([l, n, href]) => {
          const inner = (<><div className="text-3xl font-bold text-brand-600">{n}</div><div className="text-sm text-slate-500">{l}</div></>);
          return href ? (
            <Link key={l} href={href} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-brand-500">{inner}</Link>
          ) : (
            <div key={l} className="bg-white rounded-2xl border border-slate-200 p-4">{inner}</div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-semibold">7 hari terakhir</h3>
          <p className="mt-3 text-sm text-slate-600"><b className="text-xl text-slate-900">{newUsers}</b> pengguna baru</p>
          <p className="text-sm text-slate-600"><b className="text-xl text-slate-900">{newApps}</b> lamaran baru</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 md:col-span-2">
          <h3 className="font-semibold">Status lamaran</h3>
          <div className="mt-3 space-y-2">
            {applicationStatuses.map((s) => {
              const n = appCount(s);
              const pct = totalApps ? Math.round((n / totalApps) * 100) : 0;
              return (
                <div key={s} className="flex items-center gap-3 text-sm">
                  <span className="w-20 text-slate-600">{s}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-brand-600" style={{ width: `${pct}%` }} /></div>
                  <span className="w-10 text-right font-medium">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {unverified > 0 && (
        <Link href="/admin/perusahaan?verifikasi=belum" className="block rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4 text-amber-900 text-sm font-medium hover:bg-amber-100">
          ⚠️ {unverified} perusahaan belum diverifikasi. Tinjau sekarang →
        </Link>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex justify-between"><h3 className="font-semibold">Pengguna terbaru</h3><Link href="/admin/pengguna" className="text-sm text-brand-600">Semua →</Link></div>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {recentUsers.map((u) => (
              <li key={u.id} className="py-2 flex justify-between gap-3">
                <span className="min-w-0 truncate"><b>{u.name}</b> <span className="text-slate-400">{u.email}</span></span>
                <span className="text-slate-400 whitespace-nowrap">{timeAgo(u.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex justify-between"><h3 className="font-semibold">Lowongan terbaru</h3><Link href="/admin/lowongan" className="text-sm text-brand-600">Semua →</Link></div>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {recentJobs.map((j) => (
              <li key={j.id} className="py-2 flex justify-between gap-3">
                <span className="min-w-0 truncate"><b>{j.title}</b> <span className="text-slate-400">{j.company.name}</span></span>
                <span className="text-slate-400 whitespace-nowrap">{timeAgo(j.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
