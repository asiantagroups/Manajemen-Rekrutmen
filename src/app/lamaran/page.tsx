"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import CompanyLogo from "@/components/CompanyLogo";
import JobCard from "@/components/JobCard";
import { getCompany, getJob } from "@/lib/data";
import { getApplications, getSaved, removeApplication, type Application } from "@/lib/storage";

const steps = ["Terkirim", "Dilihat", "Interview", "Diterima"];

export default function LamaranPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [tab, setTab] = useState<"lamaran" | "tersimpan">("lamaran");

  useEffect(() => {
    setApps(getApplications());
    setSaved(getSaved());
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Lamaran Saya</h1>
      <div className="mt-6 flex gap-2 border-b border-slate-200">
        {(["lamaran", "tersimpan"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 -mb-px border-b-2 font-medium ${tab === t ? "border-brand-600 text-brand-600" : "border-transparent text-slate-500"}`}>
            {t === "lamaran" ? `Dilamar (${apps.length})` : `Tersimpan (${saved.length})`}
          </button>
        ))}
      </div>

      {tab === "lamaran" ? (
        apps.length === 0 ? (
          <Empty text="Kamu belum melamar pekerjaan apa pun." />
        ) : (
          <div className="mt-6 space-y-4">
            {apps.map((a) => {
              const job = getJob(a.jobId);
              if (!job) return null;
              const company = getCompany(job.companyId)!;
              const idx = steps.indexOf(a.status);
              return (
                <div key={a.jobId} className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex gap-4 items-start">
                    <CompanyLogo company={company} />
                    <div className="flex-1 min-w-0">
                      <Link href={`/lowongan/${job.id}`} className="font-semibold hover:text-brand-600">{job.title}</Link>
                      <p className="text-sm text-slate-500">{company.name} · Dilamar {new Date(a.appliedAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
                      <p className="text-xs text-slate-400 mt-1">CV: {a.cvName}</p>
                    </div>
                    <button onClick={() => { removeApplication(a.jobId); setApps(getApplications()); }} className="text-xs text-red-500 hover:underline">
                      Tarik lamaran
                    </button>
                  </div>
                  <div className="mt-5 flex items-center">
                    {steps.map((s, i) => (
                      <div key={s} className="flex-1 flex items-center">
                        <div className="flex flex-col items-center">
                          <div className={`w-7 h-7 rounded-full grid place-items-center text-xs font-bold ${i <= idx ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-500"}`}>{i + 1}</div>
                          <span className={`mt-1 text-xs ${i <= idx ? "text-brand-700" : "text-slate-400"}`}>{s}</span>
                        </div>
                        {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-1 mb-5 ${i < idx ? "bg-brand-600" : "bg-slate-200"}`} />}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : saved.length === 0 ? (
        <Empty text="Belum ada lowongan yang disimpan." />
      ) : (
        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          {saved.map((id) => getJob(id)).filter(Boolean).map((j) => <JobCard key={j!.id} job={j!} />)}
        </div>
      )}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-12 text-center">
      <div className="text-4xl">📭</div>
      <p className="mt-3 text-slate-600">{text}</p>
      <Link href="/lowongan" className="mt-4 inline-block px-5 py-2 rounded-lg bg-brand-600 text-white font-semibold">Cari Lowongan</Link>
    </div>
  );
}
