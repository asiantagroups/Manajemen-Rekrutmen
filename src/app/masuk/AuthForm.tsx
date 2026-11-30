"use client";
import { useActionState, useState } from "react";
import { login, register } from "@/app/actions/auth";

export default function AuthForm({ next, initialRole }: { next: string; initialRole: "CANDIDATE" | "EMPLOYER" }) {
  const [role, setRole] = useState(initialRole);
  const [mode, setMode] = useState<"masuk" | "daftar">("masuk");
  const [loginState, loginAction, loginPending] = useActionState(login, undefined);
  const [regState, regAction, regPending] = useActionState(register, undefined);
  const error = mode === "masuk" ? loginState?.error : regState?.error;
  const pending = loginPending || regPending;
  const input = "w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-500";

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="bg-white rounded-2xl border border-slate-200 p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-teks.svg" alt="HRD Recruitment" width={180} height={172} className="mx-auto mb-6" />
        <h1 className="text-2xl font-bold text-center">{mode === "masuk" ? "Selamat datang kembali" : "Buat akun baru"}</h1>
        {mode === "daftar" && (
          <div className="mt-6 grid grid-cols-2 bg-slate-100 rounded-xl p-1 text-sm font-medium">
            {(["CANDIDATE", "EMPLOYER"] as const).map((r) => (
              <button key={r} type="button" onClick={() => setRole(r)} className={`py-2 rounded-lg ${role === r ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}>
                {r === "CANDIDATE" ? "Pencari Kerja" : "Perekrut"}
              </button>
            ))}
          </div>
        )}
        <form key={mode} action={mode === "masuk" ? loginAction : regAction} className="mt-6 space-y-3">
          <input type="hidden" name="next" value={next} />
          <input type="hidden" name="role" value={role} />
          {mode === "daftar" && <input name="name" className={input} placeholder="Nama lengkap" required />}
          {mode === "daftar" && role === "EMPLOYER" && <input name="companyName" className={input} placeholder="Nama perusahaan" required />}
          <input name="email" className={input} type="email" placeholder="Email" required autoComplete="email" />
          <input
            name="password"
            className={input}
            type="password"
            placeholder={mode === "daftar" ? "Kata sandi (min. 8 karakter)" : "Kata sandi"}
            required
            minLength={mode === "daftar" ? 8 : undefined}
            autoComplete={mode === "daftar" ? "new-password" : "current-password"}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button disabled={pending} className="w-full py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 disabled:opacity-60">
            {pending ? "Memproses..." : mode === "masuk" ? "Masuk" : "Daftar"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">
          {mode === "masuk" ? "Belum punya akun? " : "Sudah punya akun? "}
          <button type="button" onClick={() => setMode(mode === "masuk" ? "daftar" : "masuk")} className="text-brand-600 font-semibold hover:underline">
            {mode === "masuk" ? "Daftar" : "Masuk"}
          </button>
        </p>
        {process.env.NODE_ENV !== "production" && (
          <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            <b>Akun demo</b> (sandi: <code>password123</code>)<br />
            Kandidat: kandidat@demo.id · Perekrut: perekrut@demo.id
          </div>
        )}
      </div>
    </div>
  );
}
