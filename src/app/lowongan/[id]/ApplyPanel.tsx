"use client";
import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { applyToJob, toggleSaveJob } from "@/app/actions/candidate";

type Props = {
  job: { id: string; title: string; open: boolean };
  companyName: string;
  user: { name: string; email: string; phone: string; role: string } | null;
  applied: boolean;
  initiallySaved: boolean;
  savedCvName: string | null;
};

export default function ApplyPanel({ job, companyName, user, applied, initiallySaved, savedCvName }: Props) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(initiallySaved);
  const [cvName, setCvName] = useState("");
  const [useSaved, setUseSaved] = useState(!!savedCvName);
  const [state, action, pending] = useActionState(applyToJob, undefined);
  const [savePending, startSave] = useTransition();
  const done = applied || state?.ok;
  const loginHref = `/masuk?next=${encodeURIComponent(`/lowongan/${job.id}`)}`;
  const input = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-500";

  if (user?.role === "EMPLOYER" || user?.role === "ADMIN") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-5 text-sm text-slate-500">
        Kamu masuk sebagai {user.role === "ADMIN" ? "admin" : "perekrut"}. Gunakan akun pencari kerja untuk melamar.
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:sticky lg:top-20">
        {done ? (
          <div className="text-center">
            <div className="text-3xl">🎉</div>
            <p className="font-semibold mt-2">Lamaran terkirim!</p>
            <p className="text-sm text-slate-500">Pantau statusnya di halaman Lamaran Saya.</p>
            <Link href="/lamaran" className="mt-4 block w-full py-3 rounded-xl border border-brand-600 text-brand-600 font-semibold">Lihat Lamaran</Link>
          </div>
        ) : !job.open ? (
          <button disabled className="w-full py-3 rounded-xl bg-slate-200 text-slate-500 font-semibold">Lowongan ditutup</button>
        ) : user ? (
          <button onClick={() => setOpen(true)} className="w-full py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">Lamar Sekarang</button>
        ) : (
          <Link href={loginHref} className="block text-center w-full py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">
            Masuk untuk Melamar
          </Link>
        )}
        {user ? (
          <button
            disabled={savePending}
            onClick={() => startSave(async () => { const r = await toggleSaveJob(job.id); if ("saved" in r) setSaved(!!r.saved); })}
            className="mt-3 w-full py-3 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {saved ? "★ Tersimpan" : "☆ Simpan Lowongan"}
          </button>
        ) : (
          <Link href={loginHref} className="mt-3 block text-center w-full py-3 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50">
            ☆ Simpan Lowongan
          </Link>
        )}
      </div>

      {open && !done && user && (
        <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={() => setOpen(false)}>
          <form onClick={(e) => e.stopPropagation()} action={action} className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold">Lamar: {job.title}</h2>
            <p className="text-sm text-slate-500">{companyName}</p>
            <input type="hidden" name="jobId" value={job.id} />
            <div className="mt-5 space-y-3">
              <input name="name" className={input} placeholder="Nama lengkap" defaultValue={user.name} required />
              <input name="email" type="email" className={input} placeholder="Email" defaultValue={user.email} required />
              <input name="phone" className={input} placeholder="Nomor HP / WhatsApp" defaultValue={user.phone} required />
              {savedCvName && (
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <button type="button" onClick={() => setUseSaved(true)} className={`rounded-lg border px-3 py-2 text-left ${useSaved ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}>
                    <div className="font-semibold">⚡ Lamar cepat</div>
                    <div className="text-xs text-slate-500 truncate">{savedCvName}</div>
                  </button>
                  <button type="button" onClick={() => setUseSaved(false)} className={`rounded-lg border px-3 py-2 text-left ${!useSaved ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}>
                    <div className="font-semibold">Unggah CV lain</div>
                    <div className="text-xs text-slate-500">PDF/DOC/DOCX</div>
                  </button>
                </div>
              )}
              {useSaved && savedCvName ? (
                <input type="hidden" name="useSavedCv" value="1" />
              ) : (
                <label className="block border-2 border-dashed border-slate-200 rounded-lg p-4 text-center text-sm text-slate-500 cursor-pointer hover:border-brand-500">
                  {cvName ? `📄 ${cvName}` : "Unggah CV (PDF/DOC/DOCX, maks 5MB)"}
                  <input name="cv" type="file" accept=".pdf,.doc,.docx" className="hidden" required onChange={(e) => setCvName(e.target.files?.[0]?.name ?? "")} />
                </label>
              )}
              <textarea name="coverLetter" className={input} rows={4} placeholder="Surat lamaran (opsional)" />
            </div>
            {state?.error && <p className="mt-3 text-sm text-red-600">{state.error}</p>}
            <div className="mt-5 flex gap-3 justify-end">
              <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200">Batal</button>
              <button disabled={pending} className="px-5 py-2 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-60">
                {pending ? "Mengirim..." : "Kirim Lamaran"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
