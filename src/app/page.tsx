import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import JobCard from "@/components/JobCard";
import CompanyLogo from "@/components/CompanyLogo";
import { categories } from "@/lib/data";
import { prisma } from "@/lib/db";
import { listCompanies, listJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [latest, companies, totalJobs, perCategory] = await Promise.all([
    listJobs({}, 6),
    listCompanies(),
    prisma.job.count({ where: { status: "OPEN" } }),
    prisma.job.groupBy({ by: ["category"], where: { status: "OPEN" }, _count: true }),
  ]);
  const catCount = (name: string) => perCategory.find((c) => c.category === name)?._count ?? 0;
  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-500 text-white">
        <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <p className="inline-block px-3 py-1 rounded-full bg-white/15 text-sm mb-5">🚀 {totalJobs} lowongan aktif</p>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight max-w-2xl">
            Temukan pekerjaan impianmu, <span className="text-amber-300">lebih cepat.</span>
          </h1>
          <p className="mt-4 text-lg text-white/80 max-w-xl">
            Lamar ke ribuan perusahaan terpercaya di Indonesia dengan satu profil. Gratis untuk pencari kerja.
          </p>
          <div className="mt-8 max-w-3xl">
            <SearchBar />
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm text-white/80">
            Populer:
            {["Frontend Developer", "Marketing", "Barista", "Akuntan", "Remote"].map((t) => (
              <Link key={t} href={`/lowongan?q=${encodeURIComponent(t)}`} className="underline underline-offset-2 hover:text-white">
                {t}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 -mt-8 relative">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 text-center">
          {[
            ["10rb+", "Lowongan"],
            ["2.500+", "Perusahaan"],
            ["500rb+", "Pencari Kerja"],
            ["7 hari", "Rata-rata waktu respons"],
          ].map(([n, l]) => (
            <div key={l}>
              <div className="text-2xl font-bold text-brand-600">{n}</div>
              <div className="text-sm text-slate-500">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 mt-16">
        <h2 className="text-2xl font-bold">Jelajahi berdasarkan kategori</h2>
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((c) => (
            <Link
              key={c.name}
              href={`/lowongan?kategori=${encodeURIComponent(c.name)}`}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-500 hover:shadow-sm transition"
            >
              <div className="text-3xl">{c.icon}</div>
              <div className="mt-3 font-semibold">{c.name}</div>
              <div className="text-sm text-slate-500">{catCount(c.name)} lowongan</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 mt-16">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">Lowongan terbaru</h2>
          <Link href="/lowongan" className="text-sm font-semibold text-brand-600 hover:underline">
            Lihat semua →
          </Link>
        </div>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {latest.map((j) => (
            <JobCard key={j.id} job={j} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 mt-16">
        <h2 className="text-2xl font-bold">Perusahaan yang sedang merekrut</h2>
        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {companies.slice(0, 6).map((c) => (
            <Link
              key={c.id}
              href={`/perusahaan/${c.id}`}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center text-center hover:border-brand-500 transition"
            >
              <CompanyLogo company={c} size={56} />
              <div className="mt-3 font-semibold text-sm">{c.name}</div>
              <div className="text-xs text-slate-500">{c.openJobs} lowongan</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 mt-16">
        <h2 className="text-2xl font-bold text-center">Cara kerja HRD Recruitment</h2>
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          {[
            ["1", "Buat profil", "Lengkapi profil dan unggah CV sekali saja."],
            ["2", "Lamar dengan mudah", "Lamar ke banyak lowongan hanya dengan satu klik."],
            ["3", "Pantau status", "Lihat perkembangan lamaranmu secara real-time."],
          ].map(([n, t, d]) => (
            <div key={n} className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-700 grid place-items-center font-bold">{n}</div>
              <h3 className="mt-4 font-semibold text-lg">{t}</h3>
              <p className="mt-1 text-slate-500">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 mt-16">
        <div className="rounded-3xl bg-slate-900 text-white p-10 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-bold">Sedang mencari talenta?</h2>
            <p className="mt-2 text-slate-300 max-w-lg">
              Pasang lowongan dan jangkau ratusan ribu kandidat berkualitas. Kelola pelamar dalam satu dashboard.
            </p>
          </div>
          <Link href="/rekruter" className="px-6 py-3 rounded-xl bg-accent text-slate-900 font-semibold hover:opacity-90">
            Pasang Lowongan Gratis
          </Link>
        </div>
      </section>
    </>
  );
}
