"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Job } from "@/lib/data";
import { getApplications, getSaved, saveApplication, toggleSaved } from "@/lib/storage";

export default function ApplyPanel({ job, companyName }: { job: Job; companyName: string }) {
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", cvName: "", coverLetter: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    setApplied(getApplications().some((a) => a.jobId === job.id));
    setSaved(getSaved().includes(job.id));
  }, [job.id]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.cvName) {
      setError("Lengkapi nama, email, nomor HP, dan CV.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Format email tidak valid.");
      return;
    }
    saveApplication({ jobId: job.id, ...form, appliedAt: new Date().toISOString(), status: "Terkirim" });
    setApplied(true);
    setOpen(false);
  };

  const input = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-500";

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:sticky lg:top-20">
        {applied ? (
          <div className="text-center">
            <div className="text-3xl">🎉</div>
            <p className="font-semibold mt-2">Lamaran terkirim!</p>
            <p className="text-sm text-slate-500">Pantau statusnya di halaman Lamaran Saya.</p>
            <Link href="/lamaran" className="mt-4 block w-full py-3 rounded-xl border border-brand-600 text-brand-600 font-semibold">
              Lihat Lamaran
            </Link>
          </div>
        ) : (
          <button onClick={() => setOpen(true)} className="w-full py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">
            Lamar Sekarang
          </button>
        )}
        <button
          onClick={() => setSaved(toggleSaved(job.id).includes(job.id))}
          className="mt-3 w-full py-3 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50"
        >
          {saved ? "★ Tersimpan" : "☆ Simpan Lowongan"}
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={() => setOpen(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={submit} className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold">Lamar: {job.title}</h2>
            <p className="text-sm text-slate-500">{companyName}</p>
            <div className="mt-5 space-y-3">
              <input className={input} placeholder="Nama lengkap" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className={input} placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input className={input} placeholder="Nomor HP / WhatsApp" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <label className="block border-2 border-dashed border-slate-200 rounded-lg p-4 text-center text-sm text-slate-500 cursor-pointer hover:border-brand-500">
                {form.cvName ? `📄 ${form.cvName}` : "Unggah CV (PDF, maks 5MB)"}
                <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setForm({ ...form, cvName: e.target.files?.[0]?.name ?? "" })} />
              </label>
              <textarea className={input} rows={4} placeholder="Surat lamaran (opsional)" value={form.coverLetter} onChange={(e) => setForm({ ...form, coverLetter: e.target.value })} />
            </div>
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-5 flex gap-3 justify-end">
              <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200">Batal</button>
              <button className="px-5 py-2 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700">Kirim Lamaran</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
