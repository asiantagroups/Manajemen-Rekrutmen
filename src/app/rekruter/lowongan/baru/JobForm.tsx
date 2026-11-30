"use client";
import { useActionState } from "react";
import { createJob } from "@/app/actions/employer";
import { categories, jobTypes, levels, locations, workModes } from "@/lib/data";

const input = "w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-500 bg-white";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {hint && <span className="block text-xs text-slate-400">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

function Select({ name, options }: { name: string; options: string[] }) {
  return <select name={name} className={input}>{options.map((o) => <option key={o}>{o}</option>)}</select>;
}

export default function JobForm() {
  const [state, action, pending] = useActionState(createJob, undefined);
  return (
    <form action={action} className="mt-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
      <Field label="Judul posisi"><input name="title" required className={input} placeholder="mis. Product Manager" /></Field>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Kategori"><Select name="category" options={categories.map((c) => c.name)} /></Field>
        <Field label="Lokasi"><Select name="location" options={locations} /></Field>
        <Field label="Tipe pekerjaan"><Select name="type" options={jobTypes} /></Field>
        <Field label="Sistem kerja"><Select name="mode" options={workModes} /></Field>
        <Field label="Level"><Select name="level" options={levels} /></Field>
        <Field label="Pengalaman"><input name="experience" required className={input} placeholder="mis. 1-3 tahun" /></Field>
        <Field label="Pendidikan"><input name="education" required className={input} defaultValue="Minimal S1 semua jurusan" /></Field>
        <Field label="Skill" hint="Pisahkan dengan koma"><input name="skills" className={input} placeholder="Excel, Komunikasi, SQL" /></Field>
        <Field label="Gaji minimum (Rp/bulan)"><input name="salaryMin" type="number" min={0} step={100000} required className={input} placeholder="5000000" /></Field>
        <Field label="Gaji maksimum (Rp/bulan)"><input name="salaryMax" type="number" min={0} step={100000} required className={input} placeholder="8000000" /></Field>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="showSalary" defaultChecked className="accent-brand-600" /> Tampilkan gaji di lowongan
      </label>
      <Field label="Deskripsi pekerjaan"><textarea name="description" required rows={4} className={input} /></Field>
      <Field label="Tanggung jawab" hint="Satu poin per baris"><textarea name="responsibilities" rows={4} className={input} /></Field>
      <Field label="Kualifikasi" hint="Satu poin per baris"><textarea name="requirements" rows={4} className={input} /></Field>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="px-6 py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-60">
        {pending ? "Menerbitkan..." : "Terbitkan Lowongan"}
      </button>
    </form>
  );
}
