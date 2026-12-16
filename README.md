# RawatMotor

**Buku Servis Digital, Pelacak Jadwal Ganti Suku Cadang, & Inspektor Anatomi Motor Indonesia** oleh **mrfdl**.

**Demo Live:** [https://rawatmotor-dusky.vercel.app](https://rawatmotor-dusky.vercel.app)

RawatMotor membantu pengendara sepeda motor di Indonesia memantau keausan tiap komponen — mulai dari oli mesin, CVT/rantai, kampas rem, hingga pajak STNK & SIM C — dengan perhitungan pemicu ganda (*Dual-Trigger* jarak tempuh `km` dan waktu `bulan`), rekomendasi oli serta merek suku cadang OEM/aftermarket, dan dokumentasi siap bengkel.

---

## Fitur Utama

- **Katalog 80+ Model Motor Indonesia & 8 Arsitektur Mesin:**
  Mencakup *Matic Harian (Tanpa Radiator)*, *Matic / Maxi (Pakai Radiator)*, *Matic Eropa (Vespa / Piaggio)*, *Motor Bebek*, *Motor Sport & Naked*, *Motor Trail & Adventure*, *Motor 2-Tak*, dan *Motor Listrik (EV)* lengkap dengan spesifikasi OEM (kapasitas oli, kode busi, kode aki, ukuran & tekanan ban, rasio kompresi, dan rekomendasi RON).
- **42 Suku Cadang Cerdas & Panduan Inspeksi:**
  Daftar komponen otomatis menyesuaikan tipe mesin, dilengkapi panduan fungsi, cara cek fisik, gejala aus, rekomendasi oli spesifik mesin (`JASO MB` vs `JASO MA2` vs `2T` vs `Reducer EV`), rekomendasi merek (*OEM*, *Harian*, *Performa/Touring*), serta pengaturan jadwal kustom (`km` dan `bulan`).
- **Prediksi Jatuh Tempo Adaptif & Kalkulator BBM *Full-to-Full*:**
  Input odometer otomatis saat isi bensin langsung memangkas sisa umur seluruh komponen, menghitung konsumsi riil (`km/L` dan `Rp/km`), serta memprediksi tanggal servis berikutnya berdasarkan ritme jarak tempuh harian (`km/hari`) dari riwayat BBM.
- **Rekap *Total Cost of Ownership* (TCO) & Perbandingan Antar-Motor:**
  Menggabungkan pengeluaran BBM, biaya servis & suku cadang, serta estimasi pajak STNK menjadi biaya kepemilikan total, rata-rata bulanan, dan tabel perbandingan efisiensi antar-motor di garasi.
- **Pelacak Pajak STNK (1 & 5 Tahunan) + SIM C & Kalender `.ics`:**
  Hitung mundur jatuh tempo administrasi kendaraan dan jadwal servis komponen beserta unduhan file kalender `.ics` (RFC 5545) ber-alarm otomatis.
- **Tab Anatomi & Studio Foto Motor Asli (`IndexedDB`):**
  6 filter zona komponen di atas foto motor asli pengguna (kompresi `.WebP`, hapus latar otomatis di browser, *Auto Paint Match*) dengan pin status yang dapat digeser dan dikunci.
- **Mode Bengkel (*Workshop Handoff Mode*):**
  Tampilan kontras tinggi siap tunjuk ke mekanik untuk mencatat servis multi-komponen sekaligus dan menghasilkan kode validasi sesi bengkel.
- **7 Format Ekspor Kartu `.PNG` (`2x` DPR) via Web Share API:**
  Mencakup *Hanya Kartu*, *Dengan Latar 9:16*, *Stiker Transparan*, *Decal Rute* (mendukung impor `.GPX`, rute contoh, dan rekam GPS Sunmori), *Struk Keausan Kertas*, *Struk Transparan*, serta *Sertifikat Rawat (`1080×1350`)* berstempel kode sesi bengkel untuk nilai jual kembali motor.
- **100% *Local-First*, PWA Offline & Format Angka Indonesia:**
  Langsung pakai tanpa login, mendukung mode offline PWA, pemformatan angka ribuan titik (`12.000`, `65.000`) dan desimal koma (`2,5`), serta ekspor/impor cadangan `.JSON` yang mengemas data garasi beserta foto motor `IndexedDB`.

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
