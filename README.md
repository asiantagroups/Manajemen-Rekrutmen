# Manajemen Rekrutmen — HRD Recruitment

Platform web rekrutmen untuk pencari kerja dan perusahaan di Indonesia.
Dibangun dengan **Next.js 15**, **TypeScript**, **Tailwind CSS**, **Prisma** (SQLite untuk development).

![Beranda](docs/screenshots/home.png)

## Fitur

**Pencari kerja**
- Cari lowongan dengan filter kategori, tipe, sistem kerja, level, dan gaji
- Daftar/masuk akun (password di-hash bcrypt, sesi JWT di cookie httpOnly)
- Lamar dengan upload CV (PDF/DOC/DOCX, maks 5MB)
- Simpan lowongan
- Pantau status lamaran: Terkirim → Dilihat → Interview → Diterima / Ditolak
- Tarik lamaran yang belum diproses

**Perekrut**
- Daftar sebagai perekrut (otomatis membuat profil perusahaan)
- Dashboard: statistik lowongan & pelamar
- Pasang lowongan, tutup/buka kembali lowongan
- Lihat pelamar, baca surat lamaran, unduh CV, ubah status lamaran
- Edit profil perusahaan (tampil di halaman publik)

**Keamanan CV**: file CV disimpan di luar folder publik (`storage/cv`) dan hanya bisa diunduh oleh pelamar sendiri atau perekrut dari perusahaan pemilik lowongan.

## Menjalankan secara lokal

```bash
npm install
cp .env.example .env    # lalu isi AUTH_SECRET dengan string acak
npm run db:push         # buat tabel database
npm run db:seed         # isi data contoh
npm run dev
```

Buka http://localhost:3000

### Akun demo (setelah seed)
| Peran | Email | Sandi |
|---|---|---|
| Kandidat | kandidat@demo.id | password123 |
| Perekrut (Nusantara Digital) | perekrut@demo.id | password123 |

## Struktur

```
prisma/
  schema.prisma       # model User, Company, Job, Application, SavedJob
  seed.ts             # data contoh
src/
  app/
    actions/          # server actions: auth, kandidat, perekrut
    api/cv/[id]/      # unduh CV dengan cek izin
    lowongan/         # cari & detail lowongan
    perusahaan/       # daftar & profil perusahaan
    lamaran/          # lamaran & lowongan tersimpan (kandidat)
    rekruter/         # dashboard, pasang lowongan, kelola pelamar, profil perusahaan
    masuk/            # masuk / daftar
  lib/
    auth.ts           # sesi & otorisasi
    db.ts             # Prisma client
    jobs.ts           # query lowongan & perusahaan
```

## Ke produksi
- Ganti `provider = "sqlite"` menjadi `"postgresql"` di `prisma/schema.prisma` dan isi `DATABASE_URL` dengan PostgreSQL (mis. Supabase / Neon).
- Upload CV saat ini disimpan di disk server. Untuk hosting serverless (mis. Vercel), pindahkan ke object storage (S3 / Supabase Storage / Cloudflare R2).
- Set `AUTH_SECRET` yang kuat di environment produksi.

## Screenshot
| Dashboard perekrut | Kelola pelamar | Lamaran kandidat |
|---|---|---|
| ![](docs/screenshots/dashboard.png) | ![](docs/screenshots/pelamar.png) | ![](docs/screenshots/lamaran.png) |
