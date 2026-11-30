"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { locations } from "@/lib/data";

export default function SearchBar({ initialQ = "", initialLoc = "" }: { initialQ?: string; initialLoc?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [loc, setLoc] = useState(initialLoc);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const p = new URLSearchParams();
        if (q) p.set("q", q);
        if (loc) p.set("lokasi", loc);
        router.push(`/lowongan?${p.toString()}`);
      }}
      className="bg-white rounded-2xl shadow-lg p-2 flex flex-col sm:flex-row gap-2"
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Posisi, skill, atau perusahaan"
        className="flex-1 px-4 py-3 rounded-xl outline-none text-slate-800 placeholder:text-slate-400"
      />
      <select
        value={loc}
        onChange={(e) => setLoc(e.target.value)}
        className="sm:w-48 px-4 py-3 rounded-xl bg-slate-50 text-slate-700 outline-none"
      >
        <option value="">Semua lokasi</option>
        {locations.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>
      <button className="px-6 py-3 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700">Cari</button>
    </form>
  );
}
