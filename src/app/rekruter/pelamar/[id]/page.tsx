import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatDate, monthLabel } from "@/lib/data";
import { StatusSelect } from "../../lowongan/[id]/Controls";
import { InterviewForm, NoteBox } from "./Panels";

export const metadata = { title: "Detail Pelamar — HRD Recruitment" };

export default async function PelamarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser("EMPLOYER", `/rekruter/pelamar/${id}`);
  const app = await prisma.application.findUnique({
    where: { id },
    include: {
      job: true,
      user: { include: { experiences: { orderBy: { startDate: "desc" } }, educations: { orderBy: { startYear: "desc" } } } },
    },
  });
  if (!app || app.job.companyId !== me.company?.id) notFound();
  const c = app.user;
  const skills: string[] = JSON.parse(c.skills || "[]");
  const toLocalInput = (d: Date) => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 16); // WIB

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href={`/rekruter/lowongan/${app.jobId}`} className="text-sm text-slate-500 hover:text-slate-900">← {app.job.title}</Link>
      <div className="mt-4 grid lg:grid-cols-[1fr_340px] gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex flex-wrap gap-4 items-start">
              <div className="w-14 h-14 rounded-full bg-brand-600 text-white grid place-items-center text-xl font-bold">
                {app.name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold">{app.name}</h1>
                {c.headline && <p className="text-slate-600">{c.headline}</p>}
                <p className="text-sm text-slate-500">{[c.location, app.email, app.phone].filter(Boolean).join(" · ")}</p>
              </div>
              <StatusSelect id={app.id} status={app.status} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={`/api/cv/${app.id}`} target="_blank" className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold">📄 Lihat CV</a>
              <a href={`https://wa.me/${app.phone.replace(/\D/g, "").replace(/^0/, "62")}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold">💬 WhatsApp</a>
              <a href={`mailto:${app.email}`} className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold">✉️ Email</a>
            </div>
            <p className="mt-4 text-xs text-slate-400">Melamar {formatDate(app.createdAt)}</p>
          </div>

          {app.coverLetter && (
            <Card title="Surat lamaran"><p className="text-slate-600 whitespace-pre-line">{app.coverLetter}</p></Card>
          )}
          {c.about && <Card title="Tentang kandidat"><p className="text-slate-600 whitespace-pre-line">{c.about}</p></Card>}
          {skills.length > 0 && (
            <Card title="Skill">
              <div className="flex flex-wrap gap-2">{skills.map((s) => <span key={s} className="px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-sm">{s}</span>)}</div>
            </Card>
          )}
          <Card title="Pengalaman kerja">
            {c.experiences.length === 0 ? <p className="text-sm text-slate-400">Belum diisi kandidat.</p> : (
              <ul className="space-y-4">
                {c.experiences.map((e) => (
                  <li key={e.id}>
                    <div className="font-semibold">{e.title} · <span className="font-normal text-slate-600">{e.company}</span></div>
                    <div className="text-xs text-slate-400">{monthLabel(e.startDate)} – {monthLabel(e.endDate)}</div>
                    {e.description && <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">{e.description}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Pendidikan">
            {c.educations.length === 0 ? <p className="text-sm text-slate-400">Belum diisi kandidat.</p> : (
              <ul className="space-y-3">
                {c.educations.map((e) => (
                  <li key={e.id}>
                    <div className="font-semibold">{e.school}</div>
                    <div className="text-sm text-slate-600">{e.degree}{e.field ? ` · ${e.field}` : ""} · {e.startYear} – {e.endYear ?? "Sekarang"}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <aside className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold">📅 Jadwal interview</h3>
            <InterviewForm
              applicationId={app.id}
              defaultAt={app.interviewAt ? toLocalInput(app.interviewAt) : ""}
              defaultInfo={app.interviewInfo}
            />
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold">🔒 Catatan internal</h3>
            <p className="text-xs text-slate-400">Hanya terlihat oleh tim perekrut.</p>
            <NoteBox applicationId={app.id} initial={app.note} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6">
      <h2 className="font-bold text-lg mb-3">{title}</h2>
      {children}
    </section>
  );
}
