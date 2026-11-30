# Manajemen Rekrutmen — HRD Recruitment

Platform web rekrutmen untuk pencari kerja dan perusahaan di Indonesia.
Dibangun dengan **Next.js 15**, **TypeScript**, **Tailwind CSS**, **Prisma** + **PostgreSQL**, dan **Vercel Blob** untuk CV.

![Beranda](docs/screenshots/home.png)

## Fitur

**Pencari kerja**
- Cari lowongan dengan filter kategori, tipe, sistem kerja, level, dan gaji
- Daftar/masuk akun (password di-hash bcrypt, sesi JWT di cookie httpOnly)
- Lamar dengan upload CV (PDF/DOC/DOCX, maks 5MB)
- Simpan lowongan
- Pantau status lamaran: Terkirim → Dilihat → Interview → Diterima / Ditolak
- Tarik lamaran yang belum diproses
- **Profil kandidat**: headline, skill, pengalaman, pendidikan, indikator kelengkapan profil
- **Lamar cepat** memakai CV tersimpan di profil
- **Notifikasi** saat lamaran dilihat, diundang interview, diterima/ditolak
- Filter tanggal posting, halaman bernomor, bagikan lowongan ke WhatsApp / salin link

**Perekrut**
- Daftar sebagai perekrut (otomatis membuat profil perusahaan)
- Dashboard: statistik lowongan & pelamar
- Pasang lowongan, tutup/buka kembali lowongan
- Lihat pelamar, baca surat lamaran, unduh CV, ubah status lamaran
- **Pipeline kanban**: seret kartu pelamar antar tahap (Terkirim → Dilihat → Interview → Diterima/Ditolak)
- **Detail pelamar**: profil lengkap kandidat, tombol WhatsApp/email, **catatan internal**, **jadwal interview** (kandidat otomatis diberi notifikasi)
- Notifikasi saat ada pelamar baru
- Edit profil perusahaan (tampil di halaman publik)

**Admin** (`/admin`)
- Ringkasan: jumlah pengguna, perusahaan, lowongan, lamaran, statistik 7 hari, status lamaran
- Pengguna: cari, filter peran, blokir/buka blokir (sesi langsung putus), hapus akun beserta datanya
- Perusahaan: verifikasi (lencana ✓ di halaman publik), cabut verifikasi
- Lowongan: tutup/buka, hapus lowongan yang melanggar (perekrut diberi notifikasi)
- Admin ditentukan lewat env `ADMIN_EMAILS`: akun dengan email tersebut otomatis menjadi admin saat daftar/masuk

**Keamanan CV**: file CV disimpan secara private (Vercel Blob di produksi, folder `storage/cv` di lokal) dan hanya bisa diunduh oleh pelamar sendiri atau perekrut dari perusahaan pemilik lowongan.

## Menjalankan secara lokal

Butuh PostgreSQL (lokal, Docker, atau database Neon gratis).

```bash
npm install
cp .env.example .env    # isi DATABASE_URL, DATABASE_URL_UNPOOLED, AUTH_SECRET
npm run db:migrate      # buat tabel database
npm run db:seed         # isi data contoh + akun demo
npm run dev
```

Buka http://localhost:3000

### Akun demo (setelah seed)
| Peran | Email | Sandi |
|---|---|---|
| Kandidat | kandidat@demo.id | password123 |
| Perekrut (Nusantara Digital) | perekrut@demo.id | password123 |
| Admin | admin@demo.id | password123 |

## Struktur

```
prisma/
  schema.prisma       # model User, Company, Job, Application, SavedJob
  migrations/         # migrasi PostgreSQL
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
    cv-storage.ts     # simpan/baca CV (Vercel Blob atau disk lokal)
    jobs.ts           # query lowongan & perusahaan
```

## Deploy ke Vercel (gratis)

1. **Import proyek**: di [vercel.com/new](https://vercel.com/new) pilih repo `Manajemen-Rekrutmen`, klik **Deploy** (deploy pertama boleh gagal karena database belum ada).
2. **Database**: di proyek Vercel → tab **Storage** → **Create Database** → **Neon (Postgres)** → hubungkan ke proyek. `DATABASE_URL` & `DATABASE_URL_UNPOOLED` terisi otomatis.
3. **Penyimpanan CV**: tab **Storage** → **Create** → **Blob** (pilih akses **Private** jika ada pilihan) → hubungkan ke proyek. `BLOB_READ_WRITE_TOKEN` terisi otomatis.
4. **Environment Variables** (Settings → Environment Variables):
   - `AUTH_SECRET` = string acak panjang (minimal 32 karakter)
   - `ADMIN_EMAILS` = email pemilik, mis. `nama@gmail.com` (daftar akun dengan email ini → otomatis admin)
   - `SEED_DEMO` = `true` *(opsional, mengisi 12 lowongan contoh saat database kosong)*
5. **Redeploy**: tab **Deployments** → titik tiga di deployment terakhir → **Redeploy**.

Saat build, migrasi database berjalan otomatis (`prisma migrate deploy`). Akun demo **tidak** bisa dipakai login di produksi (sandinya acak).

Setiap `git push` ke `main` akan otomatis men-deploy ulang.

### Domain sendiri (mis. hrdrekrutment.id di Hostinger)
1. Pastikan domain sudah **aktif** (domain .id wajib verifikasi dokumen PANDI di Hostinger).
2. Vercel → proyek → **Settings → Domains** → tambahkan `hrdrekrutment.id` dan `www.hrdrekrutment.id`.
3. Hostinger → **Domain → DNS / Nameservers** → isi record persis seperti yang ditampilkan Vercel
   (biasanya `A @ → 76.76.21.21` dan `CNAME www → cname.vercel-dns.com`). Hapus record A/CNAME lama yang bentrok.
4. Tunggu propagasi DNS (beberapa menit – 24 jam). Sertifikat HTTPS dibuat otomatis oleh Vercel.

## Screenshot
| Dashboard perekrut | Pipeline kanban | Detail pelamar |
|---|---|---|
| ![](docs/screenshots/dashboard.png) | ![](docs/screenshots/kanban.png) | ![](docs/screenshots/pelamar-detail.png) |
