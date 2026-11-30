/** Form pencarian + filter berbasis URL (GET), tanpa JavaScript. */
export default function Search({ q, placeholder, children }: { q?: string; placeholder: string; children?: React.ReactNode }) {
  return (
    <form className="flex flex-wrap gap-2 mb-4">
      <input name="q" defaultValue={q} placeholder={placeholder} className="flex-1 min-w-48 border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-brand-500" />
      {children}
      <button className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold">Cari</button>
    </form>
  );
}

export const selectCls = "border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white";
