import Link from "next/link";
import { notFound } from "next/navigation";
import CompanyLogo from "@/components/CompanyLogo";
import JobCard from "@/components/JobCard";
import { getCompany, getJob, jobs, postedLabel, salaryLabel } from "@/lib/data";
import ApplyPanel from "./ApplyPanel";

export function generateStaticParams() {
  return jobs.map((j) => ({ id: j.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const job = getJob((await params).id);
  return { title: job ? `${job.title} — Rekrutin` : "Lowongan — Rekrutin" };
}

export default async function JobDetail({ params }: { params: Promise<{ id: string }> }) {
  const job = getJob((await params).id);
  if (!job) notFound();
  const company = getCompany(job.companyId)!;
  const similar = jobs.filter((j) => j.id !== job.id && (j.category === job.category || j.companyId === job.companyId)).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/lowongan" className="text-sm text-slate-500 hover:text-slate-900">← Kembali ke lowongan</Link>
      <div className="mt-4 grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex gap-4">
              <CompanyLogo company={company} size={64} />
              <div>
                <h1 className="text-2xl font-bold">{job.title}</h1>
                <Link href={`/perusahaan/${company.id}`} className="text-brand-600 hover:underline">{company.name}</Link>
                <p className="text-sm text-slate-500 mt-1">📍 {job.location} · {postedLabel(job.postedDaysAgo)} · {job.applicants} pelamar</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              {[
                ["Gaji", salaryLabel(job)],
                ["Tipe", job.type],
                ["Sistem kerja", job.mode],
                ["Level", job.level],
                ["Pengalaman", job.experience],
                ["Pendidikan", job.education],
                ["Kategori", job.category],
              ].map(([k, v]) => (
                <div key={k} className="bg-slate-50 rounded-xl p-3">
                  <div className="text-slate-500 text-xs">{k}</div>
                  <div className="font-medium">{v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
            <section>
              <h2 className="font-bold text-lg">Deskripsi pekerjaan</h2>
              <p className="mt-2 text-slate-600">{job.description}</p>
            </section>
            <section>
              <h2 className="font-bold text-lg">Tanggung jawab</h2>
              <ul className="mt-2 list-disc pl-5 space-y-1 text-slate-600">
                {job.responsibilities.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </section>
            <section>
              <h2 className="font-bold text-lg">Kualifikasi</h2>
              <ul className="mt-2 list-disc pl-5 space-y-1 text-slate-600">
                {job.requirements.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </section>
            <section>
              <h2 className="font-bold text-lg">Skill</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {job.skills.map((s) => (
                  <span key={s} className="px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-sm">{s}</span>
                ))}
              </div>
            </section>
            <section>
              <h2 className="font-bold text-lg">Benefit</h2>
              <div className="mt-2 grid sm:grid-cols-2 gap-2">
                {company.benefits.map((b) => (
                  <div key={b} className="text-slate-600">✅ {b}</div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <aside className="space-y-4">
          <ApplyPanel job={job} companyName={company.name} />
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold">Tentang perusahaan</h3>
            <p className="mt-2 text-sm text-slate-600 line-clamp-4">{company.about}</p>
            <p className="mt-3 text-xs text-slate-500">{company.industry} · {company.size}</p>
            <Link href={`/perusahaan/${company.id}`} className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline">
              Lihat profil →
            </Link>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold">Lowongan serupa</h2>
          <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {similar.map((j) => <JobCard key={j.id} job={j} />)}
          </div>
        </section>
      )}
    </div>
  );
}
