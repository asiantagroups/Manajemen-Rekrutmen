import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { applicationStatuses, formatDate } from "@/lib/data";
import { JobStatusToggle, StatusSelect } from "./Controls";

export const metadata = { title: "Kelola Lowongan — HRD Recruitment" };

export default async function ManageJob({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ status?: string }> }) {
  const { id } = await params;
  const user = await requireUser("EMPLOYER", `/rekruter/lowongan/${id}`);
  const job = await prisma.job.findUnique({
    where: { id },
    include: { applications: { orderBy: { createdAt: "desc" } } },
  });
  if (!job || job.companyId !== user.company?.id) notFound();

  const filter = (await searchParams).status;
  const apps = filter ? job.applications.filter((a) => a.status === filter) : job.applications;
  const count = (s: string) => job.applications.filter((a) => a.status === s).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/rekruter" className="text-sm text-slate-500 hover:text-slate-900">← Dashboard</Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{job.title}</h1>
          <p className="text-slate-500">{job.location} · {job.type} · dibuat {formatDate(job.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/lowongan/${job.id}`} className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium">Lihat publik</Link>
          <JobStatusToggle jobId={job.id} status={job.status as "OPEN" | "CLOSED"} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        <Link href={`/rekruter/lowongan/${job.id}`} className={`px-3 py-1.5 rounded-full border ${!filter ? "bg-brand-600 text-white border-brand-600" : "bg-white border-slate-200"}`}>
          Semua ({job.applications.length})
        </Link>
        {applicationStatuses.map((s) => (
          <Link key={s} href={`?status=${s}`} className={`px-3 py-1.5 rounded-full border ${filter === s ? "bg-brand-600 text-white border-brand-600" : "bg-white border-slate-200"}`}>
            {s} ({count(s)})
          </Link>
        ))}
      </div>

      <div className="mt-4 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Pelamar</th>
              <th className="px-5 py-3 font-medium">Kontak</th>
              <th className="px-5 py-3 font-medium">CV</th>
              <th className="px-5 py-3 font-medium">Tanggal</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {apps.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">Belum ada pelamar{filter ? ` dengan status “${filter}”` : ""}.</td></tr>
            )}
            {apps.map((a) => (
              <tr key={a.id} className="border-t border-slate-100 align-top">
                <td className="px-5 py-3">
                  <div className="font-semibold">{a.name}</div>
                  {a.coverLetter && (
                    <details className="mt-1 text-xs text-slate-500 max-w-xs">
                      <summary className="cursor-pointer text-brand-600">Surat lamaran</summary>
                      <p className="mt-1 whitespace-pre-line">{a.coverLetter}</p>
                    </details>
                  )}
                </td>
                <td className="px-5 py-3 text-slate-600">
                  <div>{a.email}</div>
                  <div>{a.phone}</div>
                </td>
                <td className="px-5 py-3">
                  <a href={`/api/cv/${a.id}`} target="_blank" className="text-brand-600 hover:underline">📄 {a.cvName}</a>
                </td>
                <td className="px-5 py-3 text-slate-500 whitespace-nowrap">{formatDate(a.createdAt)}</td>
                <td className="px-5 py-3"><StatusSelect id={a.id} status={a.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
