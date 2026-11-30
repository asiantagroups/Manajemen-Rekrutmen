import type { Company } from "@/lib/data";

export default function CompanyLogo({ company, size = 48 }: { company: Company; size?: number }) {
  const initials = company.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <div
      className="grid place-items-center rounded-xl text-white font-bold shrink-0"
      style={{ background: company.color, width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </div>
  );
}
