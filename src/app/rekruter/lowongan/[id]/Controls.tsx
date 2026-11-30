"use client";
import { useTransition } from "react";
import { setApplicationStatus, setJobStatus } from "@/app/actions/employer";
import { applicationStatuses } from "@/lib/data";

const colors: Record<string, string> = {
  Terkirim: "bg-slate-100 text-slate-700",
  Dilihat: "bg-sky-50 text-sky-700",
  Interview: "bg-amber-50 text-amber-700",
  Diterima: "bg-emerald-50 text-emerald-700",
  Ditolak: "bg-red-50 text-red-700",
};

export function StatusSelect({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  return (
    <select
      defaultValue={status}
      disabled={pending}
      onChange={(e) => start(() => setApplicationStatus(id, e.target.value))}
      className={`rounded-lg px-2 py-1.5 text-sm font-medium border-0 ${colors[status] ?? ""} disabled:opacity-50`}
    >
      {applicationStatuses.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
}

export function JobStatusToggle({ jobId, status }: { jobId: string; status: "OPEN" | "CLOSED" }) {
  const [pending, start] = useTransition();
  const open = status === "OPEN";
  return (
    <button
      disabled={pending}
      onClick={() => start(() => setJobStatus(jobId, open ? "CLOSED" : "OPEN"))}
      className={`px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50 ${open ? "bg-red-50 text-red-700" : "bg-emerald-600 text-white"}`}
    >
      {open ? "Tutup lowongan" : "Buka kembali"}
    </button>
  );
}
