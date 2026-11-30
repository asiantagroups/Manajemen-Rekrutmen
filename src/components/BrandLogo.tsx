import { brand } from "@/lib/brand";

export default function BrandLogo({ size = 32, dark = false, subtitle }: { size?: number; dark?: boolean; subtitle?: string }) {
  return (
    <span className={`flex items-center gap-2 font-bold ${dark ? "text-white" : "text-slate-900"}`} style={{ fontSize: size * 0.6 }}>
      {brand.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logo} alt={brand.name} width={size} height={size} className="rounded-lg object-contain" style={{ width: size, height: size }} />
      ) : (
        <span className="grid place-items-center rounded-lg bg-brand-600 text-white" style={{ width: size, height: size, fontSize: size * 0.4 }}>
          {brand.short}
        </span>
      )}
      <span className="whitespace-nowrap">{brand.name}</span>
      {subtitle && <span className="text-xs font-semibold text-orange-500">{subtitle}</span>}
    </span>
  );
}
