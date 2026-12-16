import { RawatMotorApp } from "@/components/RawatMotorApp";

export default function HomePage() {
  return (
    <>
      <RawatMotorApp />
      <section className="sr-only" aria-label="Tentang RawatMotor">
        <h1>
          RawatMotor — Buku Servis Digital &amp; Inspektor Anatomi Motor
          Indonesia
        </h1>
        <p>
          RawatMotor oleh mrfdl adalah aplikasi web dan PWA offline untuk
          memantau jadwal servis, keausan suku cadang, efisiensi BBM, serta
          administrasi pajak sepeda motor di Indonesia secara local-first tanpa
          akun dan tanpa server.
        </p>
        <ul>
          <li>
            Katalog 80+ model motor Indonesia lintas 8 arsitektur mesin (Matic
            Harian Tanpa Radiator, Matic/Maxi Pakai Radiator, Matic Eropa
            Vespa/Piaggio, Motor Bebek, Motor Sport &amp; Naked, Motor Trail
            &amp; Adventure, Motor 2-Tak, dan Motor Listrik EV) lengkap dengan
            spesifikasi OEM.
          </li>
          <li>
            42 jenis suku cadang dengan pemantauan pemicu ganda (kilometer dan
            bulan), panduan inspeksi fisik, rekomendasi oli spesifik mesin (JASO
            MB, JASO MA2, JASO FC/FD, dan API GL-4/GL-5), rekomendasi merek OEM
            dan aftermarket, serta pengaturan jadwal kustom.
          </li>
          <li>
            Kalkulator BBM Full-to-Full dengan input odometer otomatis dan
            prediksi tanggal servis adaptif berdasarkan ritme pemakaian harian
            dari riwayat pengisian BBM.
          </li>
          <li>
            Rekap Total Cost of Ownership (TCO) dan perbandingan efisiensi
            antar-motor di garasi.
          </li>
          <li>
            Pelacak jatuh tempo pajak STNK 1 tahunan, pajak kaleng 5 tahunan,
            dan SIM C lengkap dengan ekspor pengingat kalender .ics (RFC 5545).
          </li>
          <li>
            Mode Bengkel kontras tinggi siap tunjuk ke mekanik dan studio ekspor
            7 format kartu serta Sertifikat Rawat .PNG berstempel kode sesi
            bengkel, termasuk dukungan impor rute .GPX dan rekam GPS Sunmori
            pada Decal Rute.
          </li>
        </ul>
      </section>
    </>
  );
}
