"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import SearchBar from "@/components/SearchBar";
import JobCard from "@/components/JobCard";
import { categories, jobTypes, levels, workModes, type JobView } from "@/lib/data";

type Sort = "terbaru" | "gaji";

function toggle<T>(arr: T[], v: T) {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export default function JobsExplorer({ jobs }: { jobs: JobView[] }) {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const lokasi = params.get("lokasi") ?? "";
  const [cats, setCats] = useState<string[]>(params.get("kategori") ? [params.get("kategori")!] : []);
  const [types, setTypes] = useState<string[]>([]);
  const [modes, setModes] = useState<string[]>([]);
  const [lvls, setLvls] = useState<string[]>([]);
  const [minSalary, setMinSalary] = useState(0);
  const [sort, setSort] = useState<Sort>("terbaru");
  const [posted, setPosted] = useState(0); // hari; 0 = kapan saja
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;
  const [showFilter, setShowFilter] = useState(false);

  const results = useMemo(() => {
    const ql = q.toLowerCase();
    const r = jobs.filter((j) => {
      if (ql && ![j.title, j.company.name, j.category, ...j.skills].some((s) => s.toLowerCase().includes(ql))) return false;
      if (lokasi && j.location !== lokasi && !(lokasi === "Remote" && j.mode === "Remote")) return false;
      if (cats.length && !cats.includes(j.category)) return false;
      if (types.length && !types.includes(j.type)) return false;
      if (modes.length && !modes.includes(j.mode)) return false;
      if (lvls.length && !lvls.includes(j.level)) return false;
      if (minSalary && j.salaryMax < minSalary) return false;
      if (posted && Date.now() - new Date(j.createdAt).getTime() > posted * 86_400_000) return false;
      return true;
    });
    return r.sort((a, b) => (sort === "gaji" ? b.salaryMax - a.salaryMax : b.createdAt.localeCompare(a.createdAt)));
  }, [jobs, q, lokasi, cats, types, modes, lvls, minSalary, posted, sort]);

  useEffect(() => setPage(1), [results]);
  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const shown = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const reset = () => {
    setCats([]);
    setTypes([]);
    setModes([]);
    setLvls([]);
    setMinSalary(0);
    setPosted(0);
  };

  const Group = ({ title, items, value, set }: { title: string; items: string[]; value: string[]; set: (v: string[]) => void }) => (
    <div className="py-4 border-b border-slate-100">
      <h4 className="font-semibold text-sm mb-2">{title}</h4>
      <div className="space-y-1.5">
        {items.map((i) => (
          <label key={i} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input type="checkbox" checked={value.includes(i)} onChange={() => set(toggle(value, i))} className="accent-brand-600" />
            {i}
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div className="bg-brand-700 py-8">
        <div className="mx-auto max-w-6xl px-4">
          <SearchBar key={q + lokasi} initialQ={q} initialLoc={lokasi} />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-8 grid md:grid-cols-[260px_1fr] gap-6">
        <aside className={`${showFilter ? "block" : "hidden"} md:block bg-white rounded-2xl border border-slate-200 px-5 py-2 h-fit`}>
          <div className="flex justify-between items-center pt-3">
            <h3 className="font-bold">Filter</h3>
            <button onClick={reset} className="text-xs text-brand-600 hover:underline">Reset</button>
          </div>
          <Group title="Kategori" items={categories.map((c) => c.name)} value={cats} set={setCats} />
          <Group title="Tipe Pekerjaan" items={jobTypes} value={types} set={setTypes} />
          <Group title="Sistem Kerja" items={workModes} value={modes} set={setModes} />
          <Group title="Level" items={levels} value={lvls} set={setLvls} />
          <div className="py-4 border-b border-slate-100">
            <h4 className="font-semibold text-sm mb-2">Tanggal diposting</h4>
            <div className="space-y-1.5">
              {[[0, "Kapan saja"], [1, "24 jam terakhir"], [7, "7 hari terakhir"], [30, "30 hari terakhir"]].map(([v, l]) => (
                <label key={v} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                  <input type="radio" name="posted" checked={posted === v} onChange={() => setPosted(v as number)} className="accent-brand-600" />
                  {l}
                </label>
              ))}
            </div>
          </div>
          <div className="py-4">
            <h4 className="font-semibold text-sm mb-2">Gaji minimum</h4>
            <select value={minSalary} onChange={(e) => setMinSalary(Number(e.target.value))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
              <option value={0}>Semua</option>
              <option value={5000000}>≥ Rp5 jt</option>
              <option value={10000000}>≥ Rp10 jt</option>
              <option value={15000000}>≥ Rp15 jt</option>
              <option value={20000000}>≥ Rp20 jt</option>
            </select>
          </div>
        </aside>
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <p className="text-slate-600">
              <span className="font-semibold text-slate-900">{results.length}</span> lowongan ditemukan
              {q && <> untuk “<span className="font-semibold">{q}</span>”</>}
              {lokasi && <> di <span className="font-semibold">{lokasi}</span></>}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setShowFilter(!showFilter)} className="md:hidden px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                Filter
              </button>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                <option value="terbaru">Terbaru</option>
                <option value="gaji">Gaji tertinggi</option>
              </select>
            </div>
          </div>
          {results.length ? (<>
            <div className="grid sm:grid-cols-2 gap-4">
              {shown.map((j) => (
                <JobCard key={j.id} job={j} />
              ))}
            </div>
            {pages > 1 && (
              <nav className="mt-6 flex justify-center gap-1" aria-label="Halaman">
                <button disabled={page === 1} onClick={() => { setPage(page - 1); window.scrollTo(0, 0); }} className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm disabled:opacity-40">‹</button>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button key={n} onClick={() => { setPage(n); window.scrollTo(0, 0); }} className={`w-10 py-2 rounded-lg border text-sm ${n === page ? "bg-brand-600 border-brand-600 text-white" : "bg-white border-slate-200"}`}>{n}</button>
                ))}
                <button disabled={page === pages} onClick={() => { setPage(page + 1); window.scrollTo(0, 0); }} className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm disabled:opacity-40">›</button>
              </nav>
            )}
          </>) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <div className="text-4xl">🔍</div>
              <p className="mt-3 font-semibold">Belum ada lowongan yang cocok</p>
              <p className="text-sm text-slate-500">Coba ubah kata kunci atau filter.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
