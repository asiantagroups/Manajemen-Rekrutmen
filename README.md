# Manajemen Rekrutmen (Rekrutin)

Platform web rekrutmen untuk pencari kerja dan perusahaan di Indonesia. Dibangun dengan Next.js 15, TypeScript, dan Tailwind CSS.

![Beranda](docs/screenshots/home.png)

## Fitur
- **Beranda**: pencarian lowongan, kategori, lowongan terbaru, perusahaan
- **Cari Lowongan** (`/lowongan`): filter kategori, tipe, sistem kerja, level, gaji; urutkan
- **Detail Lowongan** (`/lowongan/[id]`): info lengkap, form lamar + upload CV, simpan lowongan
- **Perusahaan** (`/perusahaan`): daftar & profil perusahaan
- **Lamaran Saya** (`/lamaran`): status lamaran & lowongan tersimpan
- **Untuk Perekrut** (`/rekruter`): form pasang lowongan
- **Masuk/Daftar** (`/masuk`): pencari kerja & perekrut

## Menjalankan
```bash
npm install
npm run dev
```
Buka http://localhost:3000

## Status
Data lowongan masih contoh (`src/lib/data.ts`). Lamaran dan lowongan yang dipasang disimpan di localStorage browser. Belum ada database dan login sungguhan.
