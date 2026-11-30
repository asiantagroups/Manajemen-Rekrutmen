import Link from "next/link";
import CompanyLogo from "@/components/CompanyLogo";
import { listCompanies } from "@/lib/jobs";

export const metadata = { title: "Perusahaan — HRD Recruitment" };
export const dynamic = "force-dynamic";

export default async function CompaniesPage() {
  const companies = await listCompanies();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Jelajahi perusahaan</h1>
      <p className="text-slate-500 mt-1">Kenali budaya kerja dan lowongan dari perusahaan terbaik.</p>
      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {companies.map((c) => (
          <Link key={c.id} href={`/perusahaan/${c.id}`} className="bg-white rounded-2xl border border-slate-200 p-6 hover:border-brand-500 hover:shadow-md transition">
            <div className="flex items-center gap-4">
              <CompanyLogo company={c} size={56} />
              <div>
                <h2 className="font-semibold">{c.name}{c.verified && <span className="ml-1 text-brand-600" title="Terverifikasi">✓</span>}</h2>
                <p className="text-sm text-slate-500">{c.industry} · {c.location}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600 line-clamp-2">{c.about || "Belum ada deskripsi."}</p>
            <div className="mt-4 flex justify-between text-sm">
              <span className="text-slate-500">{c.size}</span>
              <span className="font-semibold text-brand-600">{c.openJobs} lowongan</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
