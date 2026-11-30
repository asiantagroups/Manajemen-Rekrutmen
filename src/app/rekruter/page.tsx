"use client";
import { useEffect, useState } from "react";
import { categories, jobTypes, locations } from "@/lib/data";
import { getPostedJobs, savePostedJob, type PostedJob } from "@/lib/storage";

const empty = { title: "", company: "", location: locations[0], type: jobTypes[0], category: categories[0].name, salary: "", description: "" };

export default function RekruterPage() {
  const [posted, setPosted] = useState<PostedJob[]>([]);
  const [form, setForm] = useState(empty);
  const [done, setDone] = useState(false);

  useEffect(() => setPosted(getPostedJobs()), []);

  const input = "w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-500 bg-white";

  return (
    <div>
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-orange-300 font-semibold">Rekrutin untuk Perekrut</p>
            <h1 className="mt-2 text-4xl font-extrabold leading-tight">Rekrut talenta terbaik, lebih cepat & hemat.</h1>
            <p className="mt-4 text-slate-300">Pasang lowongan, saring kandidat dengan filter pintar, dan kelola proses rekrutmen dalam satu dashboard.</p>
            <a href="#pasang" className="mt-6 inline-block px-6 py-3 rounded-xl bg-accent font-semibold">Pasang Lowongan</a>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["⚡", "Tayang instan", "Lowongan langsung tampil ke ribuan kandidat."],
              ["🎯", "Kandidat relevan", "Rekomendasi berdasarkan skill & pengalaman."],
              ["📊", "Dashboard pelamar", "Pantau dan pindahkan kandidat antar tahap."],
              ["💬", "Chat langsung", "Hubungi kandidat tanpa perantara."],
            ].map(([i, t, d]) => (
              <div key={t} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <div className="text-2xl">{i}</div>
                <div className="mt-2 font-semibold">{t}</div>
                <div className="text-sm text-slate-400">{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pasang" className="mx-auto max-w-6xl px-4 py-12 grid lg:grid-cols-[1fr_360px] gap-6">
        <form
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            savePostedJob({ ...form, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
            setPosted(getPostedJobs());
            setForm(empty);
            setDone(true);
            setTimeout(() => setDone(false), 3000);
          }}
        >
          <h2 className="text-xl font-bold">Pasang lowongan baru</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Judul posisi"><input required className={input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="mis. Product Manager" /></Field>
            <Field label="Nama perusahaan"><input required className={input} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></Field>
            <Field label="Lokasi">
              <select className={input} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>{locations.map((l) => <option key={l}>{l}</option>)}</select>
            </Field>
            <Field label="Tipe pekerjaan">
              <select className={input} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as typeof form.type })}>{jobTypes.map((l) => <option key={l}>{l}</option>)}</select>
            </Field>
            <Field label="Kategori">
              <select className={input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</select>
            </Field>
            <Field label="Rentang gaji"><input className={input} value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="mis. Rp8–12 jt" /></Field>
          </div>
          <Field label="Deskripsi & kualifikasi">
            <textarea required rows={6} className={input} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="flex items-center gap-3">
            <button className="px-6 py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">Terbitkan Lowongan</button>
            {done && <span className="text-sm text-emerald-600">✓ Lowongan berhasil diterbitkan</span>}
          </div>
        </form>

        <aside className="bg-white rounded-2xl border border-slate-200 p-6 h-fit">
          <h3 className="font-bold">Lowongan saya ({posted.length})</h3>
          {posted.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Belum ada lowongan yang diterbitkan.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {posted.map((p) => (
                <li key={p.id} className="border border-slate-100 rounded-xl p-3">
                  <div className="font-semibold text-sm">{p.title}</div>
                  <div className="text-xs text-slate-500">{p.company} · {p.location} · {p.type}</div>
                  <div className="mt-2 flex justify-between text-xs">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">Aktif</span>
                    <span className="text-slate-400">0 pelamar</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
