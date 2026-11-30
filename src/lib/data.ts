export type JobType = "Penuh Waktu" | "Paruh Waktu" | "Kontrak" | "Magang" | "Freelance";
export type WorkMode = "Di Kantor" | "Remote" | "Hybrid";
export type Level = "Entry Level" | "Junior" | "Mid Level" | "Senior" | "Manajer";

export interface Company {
  id: string;
  name: string;
  industry: string;
  size: string;
  location: string;
  website: string;
  color: string;
  about: string;
  benefits: string[];
}

export interface Job {
  id: string;
  title: string;
  companyId: string;
  category: string;
  location: string;
  type: JobType;
  mode: WorkMode;
  level: Level;
  salaryMin: number;
  salaryMax: number;
  showSalary: boolean;
  postedDaysAgo: number;
  applicants: number;
  skills: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  education: string;
  experience: string;
}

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
export const jobTypes: JobType[] = ["Penuh Waktu", "Paruh Waktu", "Kontrak", "Magang", "Freelance"];
export const workModes: WorkMode[] = ["Di Kantor", "Remote", "Hybrid"];
export const levels: Level[] = ["Entry Level", "Junior", "Mid Level", "Senior", "Manajer"];

export const companies: Company[] = [
  {
    id: "nusantara-digital",
    name: "Nusantara Digital",
    industry: "Teknologi",
    size: "201-500 karyawan",
    location: "Jakarta",
    website: "nusantaradigital.example",
    color: "#4f46e5",
    about:
      "Nusantara Digital membangun platform pembayaran dan dompet digital untuk UMKM di seluruh Indonesia. Kami percaya teknologi dapat membuka akses keuangan bagi semua orang.",
    benefits: ["Asuransi kesehatan keluarga", "Kerja hybrid", "Laptop & tunjangan internet", "Stock option"],
  },
  {
    id: "kopi-kita",
    name: "Kopi Kita Group",
    industry: "F&B / Retail",
    size: "1000+ karyawan",
    location: "Bandung",
    website: "kopikita.example",
    color: "#b45309",
    about:
      "Jaringan kedai kopi lokal dengan 300+ gerai di 40 kota. Kami bangga menyajikan kopi dari petani Indonesia.",
    benefits: ["Diskon karyawan", "Jenjang karier jelas", "BPJS lengkap", "Pelatihan barista"],
  },
  {
    id: "awan-logistik",
    name: "Awan Logistik",
    industry: "Logistik",
    size: "501-1000 karyawan",
    location: "Surabaya",
    website: "awanlogistik.example",
    color: "#0891b2",
    about:
      "Penyedia layanan logistik end-to-end untuk e-commerce, dengan gudang pintar di 12 kota besar.",
    benefits: ["Tunjangan transportasi", "Bonus kinerja", "Asuransi", "Makan siang"],
  },
  {
    id: "sehat-bersama",
    name: "Sehat Bersama",
    industry: "Kesehatan",
    size: "51-200 karyawan",
    location: "Jakarta",
    website: "sehatbersama.example",
    color: "#16a34a",
    about:
      "Aplikasi telemedisin yang menghubungkan pasien dengan dokter dan apotek terdekat dalam hitungan menit.",
    benefits: ["Konsultasi dokter gratis", "Remote-first", "Cuti 18 hari", "Budget belajar"],
  },
  {
    id: "studio-rupa",
    name: "Studio Rupa",
    industry: "Agensi Kreatif",
    size: "11-50 karyawan",
    location: "Yogyakarta",
    website: "studiorupa.example",
    color: "#db2777",
    about:
      "Agensi branding dan desain digital yang telah membantu 150+ brand lokal tumbuh dengan identitas yang kuat.",
    benefits: ["Jam kerja fleksibel", "Lingkungan kreatif", "Proyek internasional", "Team outing"],
  },
  {
    id: "bank-maju",
    name: "Bank Maju Sejahtera",
    industry: "Perbankan",
    size: "1000+ karyawan",
    location: "Jakarta",
    website: "bankmaju.example",
    color: "#1e40af",
    about:
      "Bank nasional dengan fokus pada transformasi digital dan layanan keuangan inklusif.",
    benefits: ["Gaji ke-13 & 14", "Pinjaman karyawan", "Asuransi premium", "Dana pensiun"],
  },
];

const base = {
  education: "Minimal S1 semua jurusan",
  experience: "1-3 tahun",
};

export const jobs: Job[] = [
  {
    ...base,
    id: "1",
    title: "Frontend Developer (React)",
    companyId: "nusantara-digital",
    category: "Teknologi & IT",
    location: "Jakarta",
    type: "Penuh Waktu",
    mode: "Hybrid",
    level: "Mid Level",
    salaryMin: 12000000,
    salaryMax: 18000000,
    showSalary: true,
    postedDaysAgo: 1,
    applicants: 48,
    skills: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    description:
      "Kami mencari Frontend Developer untuk membangun dashboard merchant yang digunakan oleh ratusan ribu UMKM setiap hari.",
    responsibilities: [
      "Membangun fitur baru pada aplikasi web menggunakan React & Next.js",
      "Berkolaborasi dengan desainer dan backend engineer",
      "Menjaga performa dan aksesibilitas aplikasi",
      "Menulis unit test dan melakukan code review",
    ],
    requirements: [
      "Pengalaman 2+ tahun dengan React",
      "Menguasai TypeScript dan state management",
      "Memahami REST API dan Git",
      "Nilai plus: pengalaman dengan Next.js App Router",
    ],
    experience: "2-4 tahun",
  },
  {
    ...base,
    id: "2",
    title: "Backend Engineer (Go)",
    companyId: "nusantara-digital",
    category: "Teknologi & IT",
    location: "Remote",
    type: "Penuh Waktu",
    mode: "Remote",
    level: "Senior",
    salaryMin: 20000000,
    salaryMax: 32000000,
    showSalary: true,
    postedDaysAgo: 3,
    applicants: 31,
    skills: ["Go", "PostgreSQL", "Kafka", "Kubernetes"],
    description:
      "Rancang dan bangun layanan pembayaran berskala besar yang memproses jutaan transaksi per hari.",
    responsibilities: [
      "Merancang arsitektur microservice yang andal",
      "Mengoptimalkan query dan performa database",
      "Membimbing engineer junior",
    ],
    requirements: [
      "Pengalaman 4+ tahun sebagai backend engineer",
      "Mahir Go atau bahasa sejenis",
      "Paham sistem terdistribusi",
    ],
    experience: "4+ tahun",
  },
  {
    ...base,
    id: "3",
    title: "Store Manager",
    companyId: "kopi-kita",
    category: "Operasional",
    location: "Bandung",
    type: "Penuh Waktu",
    mode: "Di Kantor",
    level: "Manajer",
    salaryMin: 7000000,
    salaryMax: 10000000,
    showSalary: true,
    postedDaysAgo: 2,
    applicants: 76,
    skills: ["Leadership", "Retail", "Inventory", "Customer Service"],
    description: "Pimpin tim gerai untuk memberikan pengalaman terbaik kepada pelanggan.",
    responsibilities: [
      "Mengelola operasional harian gerai",
      "Memimpin dan menjadwalkan tim barista",
      "Mencapai target penjualan bulanan",
    ],
    requirements: [
      "Pengalaman 2+ tahun di posisi supervisor retail/F&B",
      "Bersedia bekerja shift",
      "Kemampuan komunikasi yang baik",
    ],
    education: "Minimal D3",
  },
  {
    ...base,
    id: "4",
    title: "Barista (Paruh Waktu)",
    companyId: "kopi-kita",
    category: "Customer Service",
    location: "Yogyakarta",
    type: "Paruh Waktu",
    mode: "Di Kantor",
    level: "Entry Level",
    salaryMin: 2500000,
    salaryMax: 3500000,
    showSalary: true,
    postedDaysAgo: 0,
    applicants: 120,
    skills: ["Kopi", "Pelayanan", "Kerja Tim"],
    description: "Bergabunglah sebagai barista dan sajikan kopi terbaik Indonesia. Pelatihan disediakan!",
    responsibilities: ["Menyiapkan minuman sesuai standar", "Melayani pelanggan dengan ramah", "Menjaga kebersihan bar"],
    requirements: ["Minimal SMA/SMK", "Tidak perlu pengalaman", "Mahasiswa dipersilakan melamar"],
    education: "Minimal SMA/SMK",
    experience: "Tanpa pengalaman",
  },
  {
    ...base,
    id: "5",
    title: "Digital Marketing Specialist",
    companyId: "sehat-bersama",
    category: "Marketing",
    location: "Jakarta",
    type: "Penuh Waktu",
    mode: "Hybrid",
    level: "Junior",
    salaryMin: 8000000,
    salaryMax: 12000000,
    showSalary: true,
    postedDaysAgo: 5,
    applicants: 64,
    skills: ["Meta Ads", "Google Ads", "SEO", "Analytics"],
    description: "Tingkatkan akuisisi pengguna aplikasi telemedisin kami melalui kampanye digital yang terukur.",
    responsibilities: [
      "Merencanakan dan menjalankan kampanye iklan berbayar",
      "Menganalisis data kampanye dan membuat laporan",
      "Mengoptimalkan konversi landing page",
    ],
    requirements: ["Pengalaman 1+ tahun di performance marketing", "Paham Google Analytics", "Berorientasi data"],
  },
  {
    ...base,
    id: "6",
    title: "UI/UX Designer",
    companyId: "studio-rupa",
    category: "Desain & Kreatif",
    location: "Yogyakarta",
    type: "Penuh Waktu",
    mode: "Hybrid",
    level: "Mid Level",
    salaryMin: 9000000,
    salaryMax: 14000000,
    showSalary: false,
    postedDaysAgo: 4,
    applicants: 39,
    skills: ["Figma", "User Research", "Design System", "Prototyping"],
    description: "Rancang pengalaman digital yang indah dan bermakna untuk klien-klien kami.",
    responsibilities: ["Melakukan riset pengguna", "Membuat wireframe dan prototipe", "Membangun design system"],
    requirements: ["Portofolio yang kuat", "Mahir Figma", "Pengalaman 2+ tahun"],
  },
  {
    ...base,
    id: "7",
    title: "Graphic Designer Intern",
    companyId: "studio-rupa",
    category: "Desain & Kreatif",
    location: "Yogyakarta",
    type: "Magang",
    mode: "Di Kantor",
    level: "Entry Level",
    salaryMin: 1500000,
    salaryMax: 2500000,
    showSalary: true,
    postedDaysAgo: 6,
    applicants: 88,
    skills: ["Illustrator", "Photoshop", "Tipografi"],
    description: "Program magang 6 bulan untuk desainer muda yang ingin belajar langsung dari proyek nyata.",
    responsibilities: ["Membantu pembuatan aset visual", "Mengikuti sesi brainstorming", "Belajar proses branding"],
    requirements: ["Mahasiswa tingkat akhir / fresh graduate", "Memiliki portofolio", "Kreatif dan mau belajar"],
    education: "Mahasiswa / Fresh Graduate",
    experience: "Tanpa pengalaman",
  },
  {
    ...base,
    id: "8",
    title: "Akuntan (Staff Accounting)",
    companyId: "awan-logistik",
    category: "Keuangan & Akuntansi",
    location: "Surabaya",
    type: "Penuh Waktu",
    mode: "Di Kantor",
    level: "Junior",
    salaryMin: 6000000,
    salaryMax: 8500000,
    showSalary: true,
    postedDaysAgo: 7,
    applicants: 54,
    skills: ["Akuntansi", "Excel", "Pajak", "SAP"],
    description: "Kelola pencatatan keuangan dan pelaporan untuk cabang Surabaya.",
    responsibilities: ["Menyusun jurnal dan laporan keuangan", "Rekonsiliasi bank", "Membantu proses audit"],
    requirements: ["S1 Akuntansi", "Paham PSAK dan perpajakan", "Teliti dan jujur"],
    education: "S1 Akuntansi",
  },
  {
    ...base,
    id: "9",
    title: "Supervisor Gudang",
    companyId: "awan-logistik",
    category: "Operasional",
    location: "Surabaya",
    type: "Kontrak",
    mode: "Di Kantor",
    level: "Mid Level",
    salaryMin: 6500000,
    salaryMax: 9000000,
    showSalary: true,
    postedDaysAgo: 2,
    applicants: 41,
    skills: ["Warehouse", "WMS", "Leadership", "K3"],
    description: "Awasi operasional gudang pintar kami agar pengiriman tetap cepat dan akurat.",
    responsibilities: ["Mengawasi proses inbound & outbound", "Mengelola tim picker", "Memastikan standar K3"],
    requirements: ["Pengalaman 3+ tahun di gudang", "Paham WMS", "Bersedia shift"],
    education: "Minimal D3",
    experience: "3+ tahun",
  },
  {
    ...base,
    id: "10",
    title: "Relationship Manager",
    companyId: "bank-maju",
    category: "Sales",
    location: "Jakarta",
    type: "Penuh Waktu",
    mode: "Di Kantor",
    level: "Senior",
    salaryMin: 15000000,
    salaryMax: 25000000,
    showSalary: false,
    postedDaysAgo: 8,
    applicants: 27,
    skills: ["Sales", "Perbankan", "Negosiasi", "Wealth Management"],
    description: "Bangun dan kelola hubungan dengan nasabah prioritas.",
    responsibilities: ["Mengelola portofolio nasabah", "Menawarkan produk investasi", "Mencapai target AUM"],
    requirements: ["Pengalaman 3+ tahun sebagai RM", "Memiliki sertifikasi WAPERD (nilai plus)", "Jaringan luas"],
    experience: "3-5 tahun",
  },
  {
    ...base,
    id: "11",
    title: "HR Business Partner",
    companyId: "bank-maju",
    category: "SDM & Rekrutmen",
    location: "Jakarta",
    type: "Penuh Waktu",
    mode: "Hybrid",
    level: "Senior",
    salaryMin: 14000000,
    salaryMax: 20000000,
    showSalary: true,
    postedDaysAgo: 10,
    applicants: 22,
    skills: ["HRBP", "Talent Management", "Hubungan Industrial"],
    description: "Menjadi mitra strategis bagi pimpinan unit bisnis dalam pengelolaan SDM.",
    responsibilities: ["Menyusun strategi people development", "Menangani hubungan industrial", "Analisis data SDM"],
    requirements: ["Pengalaman 5+ tahun di HR", "Paham UU Ketenagakerjaan", "Komunikasi yang kuat"],
    experience: "5+ tahun",
  },
  {
    ...base,
    id: "12",
    title: "Content Writer (Freelance)",
    companyId: "sehat-bersama",
    category: "Marketing",
    location: "Remote",
    type: "Freelance",
    mode: "Remote",
    level: "Junior",
    salaryMin: 3000000,
    salaryMax: 6000000,
    showSalary: true,
    postedDaysAgo: 1,
    applicants: 95,
    skills: ["Copywriting", "SEO", "Riset"],
    description: "Tulis artikel kesehatan yang mudah dipahami dan akurat untuk blog kami.",
    responsibilities: ["Menulis 10-15 artikel per bulan", "Riset topik bersama tim medis", "Optimasi SEO"],
    requirements: ["Portofolio tulisan", "Bahasa Indonesia yang baik", "Latar kesehatan nilai plus"],
  },
];

export function getCompany(id: string) {
  return companies.find((c) => c.id === id);
}

export function getJob(id: string) {
  return jobs.find((j) => j.id === id);
}

export function formatRupiah(n: number) {
  if (n >= 1_000_000) {
    const jt = n / 1_000_000;
    return `Rp${jt % 1 === 0 ? jt : jt.toFixed(1).replace(".", ",")} jt`;
  }
  return `Rp${n.toLocaleString("id-ID")}`;
}

export function salaryLabel(job: Job) {
  if (!job.showSalary) return "Gaji dirahasiakan";
  return `${formatRupiah(job.salaryMin)} – ${formatRupiah(job.salaryMax)}`;
}

export function postedLabel(days: number) {
  if (days === 0) return "Hari ini";
  if (days === 1) return "Kemarin";
  return `${days} hari lalu`;
}
