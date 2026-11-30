# HANDOFF — Proyek HRD Recruitment (Manajemen Rekrutmen)

Dokumen ini untuk sesi Claude Code berikutnya (di komputer pengguna, dengan Claude in Chrome).
Baca seluruhnya sebelum bekerja. Komunikasi dengan pengguna: **Bahasa Indonesia**, santai & jelas.
Pengguna menyebut Claude dengan nama **"Hrd"**.

---

## 1. Ringkasan proyek
- **Nama brand:** HRD Recruitment (Instagram: @hrdrecruitment, milik pengguna)
- **Nama repo:** `asiantagroups/Manajemen-Rekrutmen` (GitHub, private), branch `main`
- **Jenis:** web rekrutmen (job board + ATS sederhana) untuk pasar Indonesia, terinspirasi Glints, JobStreet, Kalibrr, LinkedIn Jobs, Indeed. **Jangan meniru nama/logo/tampilan situs lain.**
- **Domain yang disiapkan:** `hrdrekrutment.id` (Hostinger, akun **budinuarip@gmail.com**)

## 2. Teknologi
| Bagian | Pilihan |
|---|---|
| Framework | Next.js 15 (App Router, Server Actions), React 19, TypeScript |
| Styling | Tailwind CSS v4 (token warna di `src/app/globals.css`) |
| Database | **PostgreSQL** via Prisma 6 (migrasi di `prisma/migrations`) |
| Auth | Custom: bcrypt + JWT (jose) di cookie httpOnly `hrd_session` (`src/lib/auth.ts`) |
| Upload CV | `src/lib/cv-storage.ts`: Vercel Blob private jika `BLOB_READ_WRITE_TOKEN` ada, selain itu disk `storage/cv` |
| Validasi | zod |

Perintah:
```bash
npm install
cp .env.example .env      # isi variabel (lihat bagian 6)
npm run db:migrate        # migrasi dev
npm run db:seed           # data contoh + akun demo (reset DB!)
npm run dev               # http://localhost:3000
npm run build             # produksi: generate + migrate deploy + seed --if-empty + next build
npm run start
```

## 3. Desain & brand
- **Logo:** pohon hijau + dua orang berjabat tangan, di dalam lingkaran 4 segmen (atas hijau, bawah oranye). Digambar ulang sebagai vektor dari logo asli pengguna.
  - `public/logo.svg`: logo bulat (dipakai di navbar/footer, `src/lib/brand.ts`)
  - `public/logo-teks.svg`: logo + tulisan "**HRD** Recruitment" + "MANAJEMEN REKRUTMEN" (teks sudah jadi path vektor), dipakai di halaman Masuk
  - `src/app/icon.svg`: favicon
  - `docs/brand/logo-1024.png`, `docs/brand/logo-teks-1200.png`: PNG transparan
  - `docs/brand/logo-asli.jpg`: logo asli dari pengguna (arsip)
- **Warna:**
  | Token | Hex | Pemakaian |
  |---|---|---|
  | `brand-600` (utama) | `#12936A` | tombol utama, link, aksen |
  | `brand-700` | `#0B7A57` | hover, gradien hero |
  | `brand-500` | `#16A374` | gradien |
  | `brand-50/100` | `#ECFAF4` / `#D1F2E4` | latar chip/skill |
  | `accent` (oranye) | `#F4A51C` | tombol CTA sekunder (teks gelap `slate-900` di atasnya) |
  | Latar halaman | `#F6F8FB` | body |
  | Teks | `slate-900` / `slate-500` | judul / teks sekunder |
- **Font:** Inter (fallback system-ui). Judul tebal (`font-bold`/`extrabold`).
- **Gaya UI:** kartu putih `rounded-2xl` + border `slate-200`, sudut membulat, banyak ruang, ikon emoji sederhana, hero gradien hijau, footer `slate-900`. Responsif (cek di lebar 375px).
- **Bahasa UI:** Indonesia. Gaji format `Rp12 jt – Rp18 jt`. Zona waktu interview: WIB (Asia/Jakarta).

## 4. Fitur yang sudah jadi (semua sudah diuji end-to-end)
**Publik / Pencari kerja**
- Beranda (hero + pencarian, kategori, lowongan terbaru, perusahaan, cara kerja, CTA perekrut)
- `/lowongan`: filter kategori/tipe/sistem kerja/level/gaji/tanggal posting, urutkan, halaman bernomor
- `/lowongan/[id]`: detail, lamar (upload CV) atau **lamar cepat** dengan CV tersimpan, simpan lowongan, bagikan WhatsApp/salin link, lowongan serupa
- `/perusahaan`, `/perusahaan/[id]`: profil perusahaan + lencana ✓ terverifikasi
- `/masuk`: daftar/masuk (Pencari Kerja / Perekrut)
- `/profil`: headline, domisili, skill, tentang, pengalaman, pendidikan, CV tersimpan, % kelengkapan
- `/lamaran`: status lamaran (Terkirim → Dilihat → Interview → Diterima/Ditolak), info jadwal interview, tarik lamaran, tab tersimpan
- `/notifikasi` + lonceng di navbar

**Perekrut**
- `/rekruter`: dashboard statistik + tabel lowongan
- `/rekruter/lowongan/baru`: pasang lowongan
- `/rekruter/lowongan/[id]`: **kanban** drag & drop (+ tombol ← → untuk HP) atau tabel; tutup/buka lowongan
- `/rekruter/pelamar/[id]`: profil lengkap kandidat, CV, WhatsApp/email, **catatan internal**, **jadwal interview** (kandidat dapat notifikasi)
- `/rekruter/perusahaan`: edit profil perusahaan

**Admin** (`/admin`, peran `ADMIN`, ditentukan lewat env `ADMIN_EMAILS`)
- Ringkasan statistik, kelola pengguna (blokir/hapus), verifikasi perusahaan, moderasi lowongan (tutup/hapus)

**Keamanan yang sudah ada:** CV hanya bisa diunduh pelamar sendiri / perekrut pemilik lowongan (`/api/cv/[id]`); akun diblokir langsung kehilangan sesi; akun demo di produksi diberi sandi acak.

## 5. Struktur kode penting
```
prisma/schema.prisma          User, Company, Job, Application, SavedJob, Experience, Education, Notification
prisma/seed.ts, seed-data.ts  data contoh (6 perusahaan, 12 lowongan)
src/app/actions/*.ts          server actions: auth, candidate, employer, profile, admin, notifications
src/app/api/cv/               unduh CV (dengan cek izin)
src/lib/auth.ts               sesi, requireUser(role), ADMIN_EMAILS
src/lib/data.ts               konstanta (kategori, lokasi, status), helper format
src/lib/jobs.ts               query lowongan/perusahaan
src/lib/brand.ts              nama brand, logo, link Instagram
src/components/               Navbar, Footer, JobCard, CompanyLogo, BrandLogo, SearchBar
```

Akun demo (hanya setelah `npm run db:seed` lokal, sandi `password123`):
`kandidat@demo.id`, `perekrut@demo.id`, `admin@demo.id`

## 6. Environment variables
| Nama | Isi |
|---|---|
| `DATABASE_URL` | URL PostgreSQL |
| `DATABASE_URL_UNPOOLED` | URL PostgreSQL tanpa pooler (boleh sama) |
| `AUTH_SECRET` | acak ≥32 karakter: `openssl rand -base64 32`, **buat baru**, jangan dibagikan |
| `ADMIN_EMAILS` | email pemilik (dipisah koma) |
| `SEED_DEMO` | `true` untuk isi data contoh bila DB kosong (opsional) |
| `BLOB_READ_WRITE_TOKEN` | opsional, hanya jika memakai Vercel Blob |

## 7. TUGAS BERIKUTNYA: online-kan di domain hrdrekrutment.id
Pengguna: **"jangan ke Vercel"** → kemungkinan besar ingin hosting di **Hostinger**. Konfirmasi dulu.

### Status domain (dicek 30 Nov 2026 via DNS Google)
- `hrdrekrutment.id` → **NXDOMAIN** (belum ada di registry PANDI .id). Variasi ejaan juga tidak terdaftar.
- Dugaan: menunggu **verifikasi dokumen PANDI** (KTP) di Hostinger.

### Langkah (pakai Claude in Chrome, panel Hostinger sudah terbuka)
1. **Domain:** Hostinger → Domains → `hrdrekrutment.id`. Cek ejaan & status. Jika perlu verifikasi dokumen, tunjukkan ke pengguna apa yang diminta (**jangan upload dokumen/isi data pribadi tanpa izin**).
2. **Paket hosting:** cek yang dimiliki pengguna:
   - Shared/Web hosting PHP saja → **tidak bisa** menjalankan Next.js ini.
   - Business/Cloud dengan **Node.js Web App** → bisa; database tetap harus **PostgreSQL** eksternal (Neon/Supabase gratis), karena bawaan Hostinger MySQL. CV disimpan di disk (`storage/cv`) jika filesystem persisten, atau tambah object storage.
   - **VPS** (paling cocok): Ubuntu + Node.js 20+, PostgreSQL, PM2 (`npm run build && pm2 start npm --name hrd -- start`), Nginx reverse proxy ke port 3000, SSL Let's Encrypt (certbot). Pastikan folder `storage/cv` persisten & tidak diekspos Nginx.
3. **DNS** (setelah domain aktif): VPS → `A @ → IP VPS`, `A www → IP VPS` (atau CNAME www → @). Hapus record parkir lama yang bentrok.
4. **Env produksi:** isi variabel di bagian 6 (`ADMIN_EMAILS` = email pengguna).
5. **Verifikasi:** `https://hrdrekrutment.id` terbuka dengan HTTPS valid → daftar dengan email admin → masuk `/admin` → coba lamar dengan upload CV → perekrut buka CV.

## 8. Ide lanjutan (belum dikerjakan)
- Notifikasi email/WhatsApp (undangan interview, status lamaran)
- Lupa password & verifikasi email
- Pencarian kandidat (talent search) untuk perekrut
- Upload logo perusahaan (saat ini inisial berwarna)

## 9. Aturan kerja
- Commit & push ke `main` setelah perubahan, pesan commit bahasa Indonesia.
- Uji alur dengan Playwright/browser sebelum bilang selesai; kirim screenshot ke pengguna.
- Minta konfirmasi sebelum: membeli/upgrade paket, mengubah/menghapus DNS yang ada, upload dokumen, data pembayaran, menghapus data.
- Jangan simpan secret di repo atau chat.
