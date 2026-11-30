"use client";
import { useActionState } from "react";
import Link from "next/link";
import { updateCompany } from "@/app/actions/employer";
import type { CompanyView } from "@/lib/data";

const input = "w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-500 bg-white";
const sizes = ["1-10 karyawan", "11-50 karyawan", "51-200 karyawan", "201-500 karyawan", "501-1000 karyawan", "1000+ karyawan"];

export default function CompanyForm({ company }: { company: CompanyView }) {
  const [state, action, pending] = useActionState(updateCompany, undefined);
  const clean = (v: string) => (v === "-" ? "" : v);
  return (
    <form action={action} className="mt-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block text-sm font-medium text-slate-700">Nama perusahaan<input name="name" required defaultValue={company.name} className={`${input} mt-1`} /></label>
        <label className="block text-sm font-medium text-slate-700">Industri<input name="industry" required defaultValue={clean(company.industry)} className={`${input} mt-1`} placeholder="mis. Teknologi" /></label>
        <label className="block text-sm font-medium text-slate-700">Ukuran
          <select name="size" defaultValue={company.size} className={`${input} mt-1`}>{sizes.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <label className="block text-sm font-medium text-slate-700">Lokasi kantor pusat<input name="location" required defaultValue={clean(company.location)} className={`${input} mt-1`} /></label>
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">Website<input name="website" defaultValue={company.website} className={`${input} mt-1`} placeholder="perusahaan.co.id" /></label>
      </div>
      <label className="block text-sm font-medium text-slate-700">Tentang perusahaan<textarea name="about" rows={5} defaultValue={company.about} className={`${input} mt-1`} /></label>
      <label className="block text-sm font-medium text-slate-700">Benefit <span className="text-xs text-slate-400">(satu per baris)</span>
        <textarea name="benefits" rows={4} defaultValue={company.benefits.join("\n")} className={`${input} mt-1`} />
      </label>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state && !state.error && <p className="text-sm text-emerald-600">✓ Profil tersimpan</p>}
      <div className="flex gap-3">
        <button disabled={pending} className="px-6 py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-60">{pending ? "Menyimpan..." : "Simpan"}</button>
        <Link href={`/perusahaan/${company.id}`} className="px-6 py-3 rounded-xl border border-slate-200 font-semibold">Lihat halaman publik</Link>
      </div>
    </form>
  );
}
