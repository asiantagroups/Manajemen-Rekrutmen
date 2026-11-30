// Konstanta & helper yang dipakai di UI. Data lowongan/perusahaan ada di database.

export const categories = [
  { name: "Teknologi & IT", icon: "💻" },
  { name: "Marketing", icon: "📣" },
  { name: "Keuangan & Akuntansi", icon: "💰" },
  { name: "Desain & Kreatif", icon: "🎨" },
  { name: "Sales", icon: "🤝" },
  { name: "Operasional", icon: "⚙️" },
  { name: "SDM & Rekrutmen", icon: "🧑‍💼" },
  { name: "Customer Service", icon: "🎧" },
];

export const locations = ["Jakarta", "Bandung", "Surabaya", "Yogyakarta", "Bali", "Medan", "Remote"];
export const jobTypes = ["Penuh Waktu", "Paruh Waktu", "Kontrak", "Magang", "Freelance"];
export const workModes = ["Di Kantor", "Remote", "Hybrid"];
export const levels = ["Entry Level", "Junior", "Mid Level", "Senior", "Manajer"];
export const applicationStatuses = ["Terkirim", "Dilihat", "Interview", "Diterima", "Ditolak"] as const;
export type ApplicationStatus = (typeof applicationStatuses)[number];

export interface CompanyView {
  id: string;
  name: string;
  industry: string;
  size: string;
  location: string;
  website: string;
  color: string;
  about: string;
  benefits: string[];
  verified: boolean;
}

export interface JobView {
  id: string;
  title: string;
  company: CompanyView;
  category: string;
  location: string;
  type: string;
  mode: string;
  level: string;
  salaryMin: number;
  salaryMax: number;
  showSalary: boolean;
  skills: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  education: string;
  experience: string;
  status: string;
  createdAt: string;
  applicants: number;
}

export function formatRupiah(n: number) {
  if (n >= 1_000_000) {
    const jt = n / 1_000_000;
    return `Rp${jt % 1 === 0 ? jt : jt.toFixed(1).replace(".", ",")} jt`;
  }
  return `Rp${n.toLocaleString("id-ID")}`;
}

export function salaryLabel(job: Pick<JobView, "showSalary" | "salaryMin" | "salaryMax">) {
  if (!job.showSalary) return "Gaji dirahasiakan";
  return `${formatRupiah(job.salaryMin)} – ${formatRupiah(job.salaryMax)}`;
}

export function postedLabel(createdAt: string | Date) {
  const days = Math.floor((Date.now() - new Date(createdAt).getTime()) / 86_400_000);
  if (days <= 0) return "Hari ini";
  if (days === 1) return "Kemarin";
  if (days < 30) return `${days} hari lalu`;
  return new Date(createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDate(d: string | Date) {
  return new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 40);
}

export function timeAgo(d: string | Date) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "Baru saja";
  if (s < 3600) return `${Math.floor(s / 60)} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  return postedLabel(d);
}

export function monthLabel(ym: string | null) {
  if (!ym) return "Sekarang";
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("id-ID", { month: "short", year: "numeric" });
}

export const degrees = ["SMA/SMK", "D3", "D4", "S1", "S2", "S3", "Lainnya"];
