import Link from "next/link";
import CompanyLogo from "@/components/CompanyLogo";
import JobCard from "@/components/JobCard";
import { formatDate } from "@/lib/data";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { toJobView } from "@/lib/jobs";
import WithdrawButton from "./WithdrawButton";

export const metadata = { title: "Lamaran Saya — HRD Recruitment" };
const steps = ["Terkirim", "Dilihat", "Interview", "Diterima"];

export default async function LamaranPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser("CANDIDATE", "/lamaran");
  const tab = (await searchParams).tab === "tersimpan" ? "tersimpan" : "lamaran";
  const [apps, saved] = await Promise.all([
    prisma.application.findMany({ where: { userId: user.id }, include: { job: { include: { company: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.savedJob.findMany({
      where: { userId: user.id },
      include: { job: { include: { company: true, _count: { select: { applications: true } } } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Lamaran Saya</h1>
      <div className="mt-6 flex gap-2 border-b border-slate-200">
        {[["lamaran", `Dilamar (${apps.length})`], ["tersimpan", `Tersimpan (${saved.length})`]].map(([t, label]) => (
          <Link key={t} href={`/lamaran?tab=${t}`} className={`px-4 py-2 -mb-px border-b-2 font-medium ${tab === t ? "border-brand-600 text-brand-600" : "border-transparent text-slate-500"}`}>
            {label}
          </Link>
        ))}
      </div>

      {tab === "lamaran" ? (
        apps.length === 0 ? (
          <Empty text="Kamu belum melamar pekerjaan apa pun." />
        ) : (
          <div className="mt-6 space-y-4">
            {apps.map((a) => {
              const rejected = a.status === "Ditolak";
              const idx = steps.indexOf(a.status);
              return (
                <div key={a.id} className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex gap-4 items-start">
                    <CompanyLogo company={a.job.company} />
                    <div className="flex-1 min-w-0">
                      <Link href={`/lowongan/${a.jobId}`} className="font-semibold hover:text-brand-600">{a.job.title}</Link>
                      <p className="text-sm text-slate-500">{a.job.company.name} · Dilamar {formatDate(a.createdAt)}</p>
                      <a href={`/api/cv/${a.id}`} target="_blank" className="text-xs text-brand-600 hover:underline mt-1 inline-block">📄 {a.cvName}</a>
                    </div>
                    {a.status === "Terkirim" && <WithdrawButton id={a.id} />}
                  </div>
                  {a.interviewAt && !rejected && (
                    <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
                      <div className="font-semibold">📅 Undangan interview</div>
                      <div>{a.interviewAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "full", timeStyle: "short" })} WIB</div>
                      <div className="break-words">{a.interviewInfo}</div>
                    </div>
                  )}
                  {rejected ? (
                    <p className="mt-4 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-2">Maaf, lamaran ini belum berhasil. Tetap semangat!</p>
                  ) : (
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
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : saved.length === 0 ? (
        <Empty text="Belum ada lowongan yang disimpan." />
      ) : (
        <div className="mt-6 grid sm:grid-cols-2 gap-4">{saved.map((s) => <JobCard key={s.jobId} job={toJobView(s.job)} />)}</div>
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
