"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MasukPage() {
  const router = useRouter();
  const [role, setRole] = useState<"kandidat" | "perekrut">("kandidat");
  const [mode, setMode] = useState<"masuk" | "daftar">("masuk");
  const input = "w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-500";
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="bg-white rounded-2xl border border-slate-200 p-8">
        <h1 className="text-2xl font-bold text-center">{mode === "masuk" ? "Selamat datang kembali" : "Buat akun baru"}</h1>
        <div className="mt-6 grid grid-cols-2 bg-slate-100 rounded-xl p-1 text-sm font-medium">
          {(["kandidat", "perekrut"] as const).map((r) => (
            <button key={r} onClick={() => setRole(r)} className={`py-2 rounded-lg ${role === r ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}>
              {r === "kandidat" ? "Pencari Kerja" : "Perekrut"}
            </button>
          ))}
        </div>
        <form
          className="mt-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(role === "kandidat" ? "/lowongan" : "/rekruter");
          }}
        >
          {mode === "daftar" && <input className={input} placeholder="Nama lengkap" required />}
          {mode === "daftar" && role === "perekrut" && <input className={input} placeholder="Nama perusahaan" required />}
          <input className={input} type="email" placeholder="Email" required />
          <input className={input} type="password" placeholder="Kata sandi" required minLength={6} />
          <button className="w-full py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">
            {mode === "masuk" ? "Masuk" : "Daftar"}
          </button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <div className="flex-1 h-px bg-slate-200" />atau<div className="flex-1 h-px bg-slate-200" />
        </div>
        <button className="w-full py-3 rounded-xl border border-slate-200 font-medium hover:bg-slate-50">Lanjutkan dengan Google</button>
        <p className="mt-6 text-center text-sm text-slate-500">
          {mode === "masuk" ? "Belum punya akun? " : "Sudah punya akun? "}
          <button onClick={() => setMode(mode === "masuk" ? "daftar" : "masuk")} className="text-brand-600 font-semibold hover:underline">
            {mode === "masuk" ? "Daftar" : "Masuk"}
          </button>
        </p>
      </div>
    </div>
  );
}
