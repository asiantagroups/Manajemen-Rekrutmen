"use client";
import Link from "next/link";
import { useOptimistic, useTransition, useState } from "react";
import { setApplicationStatus } from "@/app/actions/employer";
import { applicationStatuses } from "@/lib/data";

type Card = { id: string; name: string; status: string; createdAt: string; interviewAt: string | null; hasNote: boolean };

const colStyle: Record<string, string> = {
  Terkirim: "border-t-slate-400",
  Dilihat: "border-t-sky-500",
  Interview: "border-t-amber-500",
  Diterima: "border-t-emerald-500",
  Ditolak: "border-t-red-500",
};

export default function Board({ cards }: { cards: Card[] }) {
  const [items, move] = useOptimistic(cards, (state, { id, status }: { id: string; status: string }) =>
    state.map((c) => (c.id === id ? { ...c, status } : c))
  );
  const [, start] = useTransition();
  const [over, setOver] = useState<string | null>(null);

  const changeStatus = (id: string, status: string) =>
    start(async () => {
      move({ id, status });
      await setApplicationStatus(id, status);
    });

  return (
    <div className="grid grid-flow-col auto-cols-[minmax(200px,1fr)] gap-3 overflow-x-auto pb-2">
      {applicationStatuses.map((s) => {
        const col = items.filter((c) => c.status === s);
        return (
          <div
            key={s}
            onDragOver={(e) => { e.preventDefault(); setOver(s); }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData("text/plain"); if (id) changeStatus(id, s); }}
            className={`rounded-2xl border border-slate-200 border-t-4 ${colStyle[s]} p-3 min-h-64 transition ${over === s ? "bg-brand-50" : "bg-slate-50"}`}
          >
            <div className="flex justify-between items-center px-1 mb-3">
              <h3 className="font-semibold text-sm">{s}</h3>
              <span className="text-xs bg-white border border-slate-200 rounded-full px-2 py-0.5">{col.length}</span>
            </div>
            <div className="space-y-2">
              {col.map((c) => {
                const i = applicationStatuses.indexOf(c.status as (typeof applicationStatuses)[number]);
                return (
                  <div
                    key={c.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)}
                    className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm cursor-grab active:cursor-grabbing"
                  >
                    <Link href={`/rekruter/pelamar/${c.id}`} className="font-semibold text-sm hover:text-brand-600">{c.name}</Link>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {new Date(c.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                      {c.hasNote && " · 📝"}
                    </div>
                    {c.interviewAt && (
                      <div className="mt-1 text-xs text-amber-700">
                        📅 {new Date(c.interviewAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} WIB
                      </div>
                    )}
                    {/* Tombol pindah untuk layar sentuh (tanpa drag) */}
                    <div className="mt-2 flex justify-between">
                      <button disabled={i <= 0} onClick={() => changeStatus(c.id, applicationStatuses[i - 1])} className="text-xs px-2 py-0.5 rounded border border-slate-200 disabled:opacity-30" aria-label="Pindah ke kiri">←</button>
                      <button disabled={i >= applicationStatuses.length - 1} onClick={() => changeStatus(c.id, applicationStatuses[i + 1])} className="text-xs px-2 py-0.5 rounded border border-slate-200 disabled:opacity-30" aria-label="Pindah ke kanan">→</button>
                    </div>
                  </div>
                );
              })}
              {col.length === 0 && <p className="text-xs text-slate-400 text-center py-6">Seret kartu ke sini</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
