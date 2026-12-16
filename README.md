# RawatMotor

**Buku Servis Digital, Pelacak Jadwal Ganti Suku Cadang, & Inspektor Anatomi Motor Indonesia** oleh **mrfdl**.

**Demo Live:** [https://rawatmotor-dusky.vercel.app](https://rawatmotor-dusky.vercel.app)

RawatMotor membantu pengendara sepeda motor di Indonesia memantau keausan tiap komponen — mulai dari oli mesin, CVT/rantai, kampas rem, hingga pajak STNK & SIM C — dengan perhitungan pemicu ganda (*Dual-Trigger* jarak tempuh `km` dan waktu `bulan`), rekomendasi oli serta merek suku cadang OEM/aftermarket, dan dokumentasi siap bengkel.

---

## Fitur Utama

- **8 Arsitektur Mesin & 80 Model Motor Indonesia:**
  Mendukung klasifikasi alami (*Matic Harian Tanpa Radiator*, *Matic / Maxi Pakai Radiator*, *Matic Eropa Vespa/Piaggio*, *Motor Bebek*, *Motor Sport & Naked*, *Motor Trail & Adventure*, *Motor 2-Tak*, dan *Motor Listrik EV*) lengkap dengan spesifikasi OEM (takaran oli, ukuran ban, tekanan angin solo/boncengan, kode busi, rasio kompresi, RON BBM, dan kode aki).
- **42 Jenis Suku Cadang & Engine Rekomendasi Oli:**
  - Pelacakan otomatis *Dual-Trigger* (mana yang lebih dulu tercapai antara batas kilometer dan batas bulan), menampilkan umur pemakaian (*"Diganti 48 hari lalu"*) dan pengingat jadwal berikutnya (*"1.250 km lagi atau 12 hari lagi"*).
  - Rekomendasi oli spesifik mesin (`JASO MB` untuk matic kopling kering, `JASO MA2` untuk kopling basah, `JASO FC/FD` untuk 2-Tak, `API GL-4/GL-5` untuk reducer EV) beserta opsi merek OEM, Harian, dan Touring/Performa.
- **Inspektor Anatomi Interaktif & Studio Foto Motor (`IndexedDB`):**
  - Unggah foto motor asli (tersimpan terkompresi `.WebP` di `IndexedDB`), dukungan hapus latar otomatis berbasis canvas, *Auto Paint Match*, serta pin inspeksi yang dapat digeser (*drag & lock*) di atas foto motor Anda.
- **Pelacak Pajak STNK (1 & 5 Tahunan), SIM C & Kalender `.ics`:**
  - Hitung mundur jatuh tempo pajak tahunan, kaleng 5 tahunan, dan SIM C, serta ekspor berkas kalender standar RFC 5545 (`.ics`) dengan alarm pengingat otomatis untuk jadwal pajak maupun jadwal servis suku cadang.
- **Mode Bengkel & Riwayat Catatan Servis / BBM (`Full-to-Full`):**
  - Mode Bengkel ber kontras tinggi siap tunjuk ke montir berisi spesifikasi OEM, rekomendasi oli/merek, dan checklist servis multi-item.
  - Pencatat Trip Logger, log servis, log BBM *Full-to-Full* (`km/L` & biaya operasional `Rp/km`), serta ekspor/impor cadangan `.JSON` v2 utuh beserta foto `IndexedDB`.
- **7 Format Ekspor `.PNG` Resolusi Tinggi:**
  Termasuk Kartu Trip, Latar Story `9:16`, Stiker Transparan, Decal Rute, Struk Keausan Kertas, Struk Transparan, dan **Sertifikat Riwayat Rawat (`1080×1350`)**.

---

## Arsitektur *Local-First* & PWA Offline

Seluruh data kendaraan, riwayat servis, log BBM, dan foto motor disimpan langsung di perangkat pengguna (`localStorage` & `IndexedDB`) tanpa memerlukan akun, login, maupun server database eksternal. Service worker (`public/sw.js`) menggunakan strategi *network-first* untuk navigasi HTML agar pembaruan rilis selalu segar, dan *cache fallback* agar tetap dapat dibuka saat offline di area bengkel atau SPBU.

---

## Instalasi & Pengembangan Lokal

```bash
# 1. Masuk ke direktori proyek
cd rawatmotor

# 2. Pasang dependensi
npm install

# 3. Jalankan server pengembangan
npm run dev

# 4. Jalankan unit test, typecheck, linter, dan build produksi
npm test
npx tsc --noEmit
npm run lint
npm run build
```

---

Dibangun dengan Next.js (App Router), TypeScript, dan Tailwind CSS oleh **mrfdl**.
