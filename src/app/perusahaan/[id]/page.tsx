import { notFound } from "next/navigation";
import CompanyLogo from "@/components/CompanyLogo";
import JobCard from "@/components/JobCard";
import { getCompanyView, listJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export default async function CompanyDetail({ params }: { params: Promise<{ id: string }> }) {
  const company = await getCompanyView((await params).id);
  if (!company) notFound();
  const list = await listJobs({ companyId: company.id });
  return (
    <div>
      <div className="h-40" style={{ background: `linear-gradient(135deg, ${company.color}, #0f172a)` }} />
      <div className="mx-auto max-w-6xl px-4 -mt-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row gap-5 sm:items-center">
          <div className="ring-4 ring-white rounded-xl w-fit"><CompanyLogo company={company} size={88} /></div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              {company.name}
              {company.verified && <span className="text-xs font-semibold px-2 py-1 rounded-full bg-brand-50 text-brand-700">✓ Terverifikasi</span>}
            </h1>
            <p className="text-slate-500">{company.industry} · {company.size} · 📍 {company.location}</p>
            {company.website && <p className="text-sm text-brand-600 mt-1">🌐 {company.website}</p>}
          </div>
        </div>
        <div className="mt-6 grid lg:grid-cols-[1fr_320px] gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-lg">Tentang kami</h2>
            <p className="mt-2 text-slate-600 whitespace-pre-line">{company.about || "Belum ada deskripsi."}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-lg">Benefit</h2>
            <ul className="mt-2 space-y-1 text-slate-600">
              {company.benefits.map((b) => <li key={b}>✅ {b}</li>)}
            </ul>
          </div>
        </div>
        <h2 className="mt-10 text-xl font-bold">Lowongan di {company.name} ({list.length})</h2>
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((j) => <JobCard key={j.id} job={j} />)}
        </div>
      </div>
    </div>
  );
}
