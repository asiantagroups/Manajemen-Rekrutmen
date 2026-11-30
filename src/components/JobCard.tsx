import Link from "next/link";
import { getCompany, postedLabel, salaryLabel, type Job } from "@/lib/data";
import CompanyLogo from "./CompanyLogo";

export default function JobCard({ job }: { job: Job }) {
  const company = getCompany(job.companyId)!;
  return (
    <Link
      href={`/lowongan/${job.id}`}
      className="group block bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-500 hover:shadow-md transition"
    >
      <div className="flex gap-4">
        <CompanyLogo company={company} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-slate-900 group-hover:text-brand-600 truncate">{job.title}</h3>
          <p className="text-sm text-slate-500 truncate">{company.name}</p>
        </div>
      </div>
      <p className={`mt-4 text-sm font-semibold ${job.showSalary ? "text-emerald-600" : "text-slate-400"}`}>
        {salaryLabel(job)}
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600">📍 {job.location}</span>
        <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600">{job.type}</span>
        <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600">{job.mode}</span>
        <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600">{job.experience}</span>
      </div>
      <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-xs text-slate-400">
        <span>{postedLabel(job.postedDaysAgo)}</span>
        <span>{job.applicants} pelamar</span>
      </div>
    </Link>
  );
}
