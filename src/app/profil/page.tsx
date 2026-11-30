import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { monthLabel } from "@/lib/data";
import { BasicForm, CvForm, DeleteButton, EducationForm, ExperienceForm } from "./Forms";

export const metadata = { title: "Profil Saya — HRD Recruitment" };

export default async function ProfilPage() {
  const me = await requireUser("CANDIDATE", "/profil");
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: me.id },
    include: { experiences: { orderBy: { startDate: "desc" } }, educations: { orderBy: { startYear: "desc" } } },
  });
  const skills: string[] = JSON.parse(user.skills || "[]");

  const checks = [
    ["Headline", !!user.headline],
    ["Nomor HP", !!user.phone],
    ["Lokasi", !!user.location],
    ["Tentang saya", !!user.about],
    ["Skill", skills.length > 0],
    ["Pengalaman", user.experiences.length > 0],
    ["Pendidikan", user.educations.length > 0],
    ["CV", !!user.cvFile],
  ] as const;
  const pct = Math.round((checks.filter(([, ok]) => ok).length / checks.length) * 100);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row gap-6 sm:items-center">
        <div className="w-16 h-16 rounded-full bg-brand-600 text-white grid place-items-center text-2xl font-bold shrink-0">
          {user.name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-slate-600">{user.headline || "Tambahkan headline, mis. “Frontend Developer · 3 tahun pengalaman”"}</p>
          <p className="text-sm text-slate-400">{[user.location, user.email, user.phone].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="sm:w-56">
          <div className="flex justify-between text-sm"><span className="font-medium">Kelengkapan profil</span><span className="font-bold text-brand-600">{pct}%</span></div>
          <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-brand-600 rounded-full" style={{ width: `${pct}%` }} /></div>
          {pct < 100 && (
            <p className="mt-2 text-xs text-slate-500">Lengkapi: {checks.filter(([, ok]) => !ok).map(([l]) => l).join(", ")}</p>
          )}
        </div>
      </div>

      <Section title="CV untuk lamar cepat" desc="CV ini bisa dipakai langsung saat melamar, tanpa unggah ulang.">
        <CvForm cvName={user.cvName} />
      </Section>

      <Section title="Data diri">
        <BasicForm user={{ name: user.name, phone: user.phone ?? "", headline: user.headline, location: user.location, about: user.about, skills: skills.join(", ") }} />
      </Section>

      <Section title="Pengalaman kerja">
        <ul className="space-y-4 mb-6">
          {user.experiences.map((e) => (
            <li key={e.id} className="flex gap-4 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-lg bg-slate-100 grid place-items-center">💼</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{e.title}</div>
                <div className="text-sm text-slate-600">{e.company}</div>
                <div className="text-xs text-slate-400">{monthLabel(e.startDate)} – {monthLabel(e.endDate)}</div>
                {e.description && <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">{e.description}</p>}
              </div>
              <DeleteButton kind="experience" id={e.id} />
            </li>
          ))}
        </ul>
        <ExperienceForm />
      </Section>

      <Section title="Pendidikan">
        <ul className="space-y-4 mb-6">
          {user.educations.map((e) => (
            <li key={e.id} className="flex gap-4 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-lg bg-slate-100 grid place-items-center">🎓</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{e.school}</div>
                <div className="text-sm text-slate-600">{e.degree}{e.field ? ` · ${e.field}` : ""}</div>
                <div className="text-xs text-slate-400">{e.startYear} – {e.endYear ?? "Sekarang"}</div>
              </div>
              <DeleteButton kind="education" id={e.id} />
            </li>
          ))}
        </ul>
        <EducationForm />
      </Section>
    </div>
  );
}

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {desc && <p className="text-sm text-slate-500">{desc}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
