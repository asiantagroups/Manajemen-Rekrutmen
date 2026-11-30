"use client";
import { useState } from "react";

export default function ShareButtons({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;
  const btn = "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold hover:bg-slate-50";
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <h3 className="font-semibold text-sm">Bagikan lowongan</h3>
      <div className="mt-3 flex gap-2">
        <button
          className={`${btn} text-emerald-700`}
          onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Lowongan: ${title}\n${url()}`)}`, "_blank", "noopener")}
        >
          💬 WhatsApp
        </button>
        <button
          className={btn}
          onClick={async () => {
            try { await navigator.clipboard.writeText(url()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
          }}
        >
          🔗 {copied ? "Tersalin!" : "Salin link"}
        </button>
      </div>
    </div>
  );
}
