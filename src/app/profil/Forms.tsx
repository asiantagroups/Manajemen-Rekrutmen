"use client";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { addEducation, addExperience, deleteEducation, deleteExperience, updateProfile, uploadProfileCv, type ProfileState } from "@/app/actions/profile";
import { degrees } from "@/lib/data";

const input = "w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-500 bg-white";
const btn = "px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 disabled:opacity-60";

function Msg({ state, ok = "✓ Tersimpan" }: { state: ProfileState; ok?: string }) {
  if (state?.error) return <p className="text-sm text-red-600">{state.error}</p>;
  if (state?.ok) return <p className="text-sm text-emerald-600">{ok}</p>;
  return null;
}

function F({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {hint && <span className="ml-1 text-xs text-slate-400">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function BasicForm({ user }: { user: { name: string; phone: string; headline: string; location: string; about: string; skills: string } }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="grid sm:grid-cols-2 gap-4">
      <F label="Nama lengkap"><input name="name" required defaultValue={user.name} className={input} /></F>
      <F label="Nomor HP / WhatsApp"><input name="phone" defaultValue={user.phone} className={input} /></F>
      <F label="Headline" className="sm:col-span-2"><input name="headline" defaultValue={user.headline} className={input} placeholder="mis. Staff Admin · 2 tahun pengalaman" /></F>
      <F label="Domisili"><input name="location" defaultValue={user.location} className={input} placeholder="mis. Jakarta Selatan" /></F>
      <F label="Skill" hint="pisahkan dengan koma"><input name="skills" defaultValue={user.skills} className={input} placeholder="Excel, Komunikasi, Canva" /></F>
      <F label="Tentang saya" className="sm:col-span-2"><textarea name="about" rows={4} defaultValue={user.about} className={input} /></F>
      <div className="sm:col-span-2 flex items-center gap-3">
        <button disabled={pending} className={btn}>{pending ? "Menyimpan..." : "Simpan"}</button>
        <Msg state={state} />
      </div>
    </form>
  );
}

function useResetOnOk(state: ProfileState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok) ref.current?.reset(); }, [state]);
  return ref;
}

export function ExperienceForm() {
  const [state, action, pending] = useActionState(addExperience, undefined);
  const ref = useResetOnOk(state);
  const [current, setCurrent] = useState(false);
  return (
    <details className="rounded-xl border border-dashed border-slate-300 p-4">
      <summary className="cursor-pointer font-semibold text-brand-600">+ Tambah pengalaman</summary>
      <form ref={ref} action={action} className="mt-4 grid sm:grid-cols-2 gap-4">
        <F label="Jabatan"><input name="title" required className={input} /></F>
        <F label="Perusahaan"><input name="company" required className={input} /></F>
        <F label="Mulai"><input name="startDate" type="month" required className={input} /></F>
        <F label="Selesai">
          <input name="endDate" type="month" disabled={current} className={`${input} disabled:bg-slate-50`} />
          <label className="mt-1 flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={current} onChange={(e) => setCurrent(e.target.checked)} className="accent-brand-600" /> Masih bekerja di sini
          </label>
        </F>
        <F label="Deskripsi" className="sm:col-span-2"><textarea name="description" rows={3} className={input} /></F>
        <div className="sm:col-span-2 flex items-center gap-3">
          <button disabled={pending} className={btn}>{pending ? "Menyimpan..." : "Tambah"}</button>
          <Msg state={state} ok="✓ Ditambahkan" />
        </div>
      </form>
    </details>
  );
}

export function EducationForm() {
  const [state, action, pending] = useActionState(addEducation, undefined);
  const ref = useResetOnOk(state);
  return (
    <details className="rounded-xl border border-dashed border-slate-300 p-4">
      <summary className="cursor-pointer font-semibold text-brand-600">+ Tambah pendidikan</summary>
      <form ref={ref} action={action} className="mt-4 grid sm:grid-cols-2 gap-4">
        <F label="Sekolah / Kampus" className="sm:col-span-2"><input name="school" required className={input} /></F>
        <F label="Jenjang"><select name="degree" className={input} defaultValue="S1">{degrees.map((d) => <option key={d}>{d}</option>)}</select></F>
        <F label="Jurusan"><input name="field" className={input} /></F>
        <F label="Tahun masuk"><input name="startYear" type="number" min={1960} max={2100} required className={input} /></F>
        <F label="Tahun lulus" hint="kosongkan jika belum lulus"><input name="endYear" type="number" min={1960} max={2100} className={input} /></F>
        <div className="sm:col-span-2 flex items-center gap-3">
          <button disabled={pending} className={btn}>{pending ? "Menyimpan..." : "Tambah"}</button>
          <Msg state={state} ok="✓ Ditambahkan" />
        </div>
      </form>
    </details>
  );
}

export function CvForm({ cvName }: { cvName: string | null }) {
  const [state, action, pending] = useActionState(uploadProfileCv, undefined);
  const [file, setFile] = useState("");
  return (
    <form action={action} className="flex flex-col sm:flex-row gap-3 sm:items-center">
      {cvName ? (
        <a href="/api/cv/saya" target="_blank" className="flex-1 rounded-xl bg-slate-50 px-4 py-3 text-sm text-brand-700 font-medium hover:underline truncate">📄 {cvName}</a>
      ) : (
        <p className="flex-1 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Belum ada CV tersimpan.</p>
      )}
      <label className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer hover:bg-slate-50 truncate max-w-60">
        {file || (cvName ? "Ganti CV" : "Pilih CV")}
        <input name="cv" type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
      </label>
      {file && <button disabled={pending} className={btn}>{pending ? "Mengunggah..." : "Unggah"}</button>}
      <Msg state={state} ok="✓ CV tersimpan" />
    </form>
  );
}

export function DeleteButton({ kind, id }: { kind: "experience" | "education"; id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => confirm("Hapus data ini?") && start(() => (kind === "experience" ? deleteExperience(id) : deleteEducation(id)))}
      className="self-start text-xs text-red-500 hover:underline disabled:opacity-50"
    >
      Hapus
    </button>
  );
}
