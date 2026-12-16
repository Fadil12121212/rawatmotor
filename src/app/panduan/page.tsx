import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LAST_UPDATED_LABEL, buildReportIssueUrl } from "@/lib/siteInfo";

export const metadata: Metadata = {
  title: "Panduan Penggunaan & FAQ | RawatMotor",
  description:
    "Panduan 4 langkah mulai memakai RawatMotor, cara pasang ke layar utama iPhone/Android, serta FAQ cadangan data dan Mode Bengkel.",
  alternates: {
    canonical: "/panduan",
  },
  openGraph: {
    title: "Panduan Penggunaan & FAQ | RawatMotor",
    description:
      "Panduan 4 langkah mulai memakai RawatMotor, cara pasang ke layar utama iPhone/Android, dan FAQ lengkap.",
    url: "/panduan",
    type: "article",
    locale: "id_ID",
  },
};

const FAQS = [
  {
    q: "Di mana data motor saya disimpan?",
    a: "Seluruh data motor, odometer, riwayat servis, BBM, dan foto disimpan langsung di browser perangkat Anda (localStorage dan IndexedDB), bukan di server kami.",
  },
  {
    q: "Apa yang terjadi jika saya ganti HP atau browser?",
    a: "Karena data tersimpan lokal di perangkat, data tidak berpindah otomatis. Lakukan ekspor cadangan .JSON secara berkala lalu impor di HP baru. Perlu diketahui juga, Safari di iPhone dapat menghapus data situs yang lama tidak dibuka, jadi pasang aplikasi ke layar utama dan ekspor cadangan rutin.",
  },
  {
    q: "Bagaimana cara membuat cadangan data?",
    a: "Buka tab Struk, gulir ke bagian Cadangan Data, lalu tekan Ekspor .JSON (foto motor ikut tersimpan). Simpan berkas .JSON tersebut di tempat yang aman seperti Google Drive atau penyimpanan HP.",
  },
  {
    q: "Apakah RawatMotor gratis?",
    a: "Ya, seluruh fitur RawatMotor dapat digunakan gratis langsung di browser tanpa perlu membuat akun atau berlangganan.",
  },
  {
    q: "Bagaimana cara memakai Mode Bengkel?",
    a: "Tekan tombol Mode Bengkel di bagian atas saat berada di bengkel. Tampilan kontras tinggi menampilkan komponen yang paling mendesak beserta takaran oli/busi/ban, lalu Anda bisa mencentang komponen yang diganti agar tercatat sebagai riwayat servis.",
  },
  {
    q: "Apa arti skor kesehatan dan status 'Belum dicatat'?",
    a: "Skor kesehatan dihitung dari rata-rata sisa umur komponen yang sudah memiliki riwayat servis (minimal 3 komponen tercatat; jika kurang, tampil 'Belum cukup data'). Komponen dengan status 'Belum dicatat' berarti belum pernah diisi riwayat gantinya dan tidak dihitung sebagai Terlewat.",
  },
  {
    q: "Bagaimana cara memakai pengingat kalender .ics?",
    a: "Pada halaman Garasi, isi tanggal pajak STNK atau ketuk tombol kalender (.ics) di pengingat servis terdekat. Buka file .ics hasil unduhan untuk memasukkannya ke Google Calendar atau Apple Calendar lengkap dengan pengingat otomatis.",
  },
  {
    q: "Bagaimana cara melapor jika ada data motor atau interval yang keliru?",
    a: "Jika tombol laporan tersedia di halaman ini atau halaman Sumber Data, Anda dapat mengirim laporan yang hanya berisi nama model motor dan nama komponen tanpa menyertakan odometer atau plat nomor.",
  },
];

export default function PanduanPage() {
  const reportUrl = buildReportIssueUrl();

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-border-studio bg-bg-card px-3.5 py-1.5 text-xs font-semibold text-text-primary hover:border-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Aplikasi</span>
          </Link>
          <span className="text-xs text-text-muted">
            Terakhir diperbarui: {LAST_UPDATED_LABEL}
          </span>
        </div>

        <header className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h1 className="editorial-heading text-2xl font-bold text-text-primary">
            Panduan Penggunaan RawatMotor
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            RawatMotor adalah buku servis digital untuk memantau jadwal ganti
            suku cadang motor berdasarkan jarak tempuh (km) dan waktu (bulan),
            lengkap dengan catatan BBM dan ekspor kartu riwayat. Aplikasi ini
            berjalan langsung di perangkat Anda dan tetap dapat dibuka saat
            offline.
          </p>
        </header>

        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Cara Mulai dalam 4 Langkah
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-text-secondary">
            <li>
              <strong className="text-text-primary">Pilih motor:</strong> Tekan{" "}
              <em>Isi Data Motor Saya</em> lalu pilih model motor dari daftar
              atau klasifikasi mesin yang sesuai.
            </li>
            <li>
              <strong className="text-text-primary">Isi odometer:</strong>{" "}
              Masukkan angka odometer spidometer motor Anda saat ini.
            </li>
            <li>
              <strong className="text-text-primary">Atur Cepat:</strong> Pilih
              komponen yang masih Anda ingat kapan terakhir diganti, atau lewati
              (otomatis berstatus <em>Belum dicatat</em>).
            </li>
            <li>
              <strong className="text-text-primary">Catat servis:</strong>{" "}
              Setiap selesai ganti komponen atau isi BBM, catat di aplikasi agar
              sisa umur komponen dan skor selalu akurat.
            </li>
          </ol>
        </section>

        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Cara Pasang ke Layar Utama (PWA Offline)
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border-studio bg-bg-secondary/50 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-accent">
                iPhone (Safari)
              </div>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-text-secondary">
                <li>Buka RawatMotor di browser Safari.</li>
                <li>Ketuk ikon Bagikan (kotak dengan panah ke atas).</li>
                <li>Pilih &ldquo;Tambah ke Layar Utama&rdquo; lalu konfirmasi.</li>
              </ol>
            </div>
            <div className="rounded-xl border border-border-studio bg-bg-secondary/50 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-accent">
                Android (Chrome)
              </div>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-text-secondary">
                <li>Buka RawatMotor di browser Chrome.</li>
                <li>Ketuk menu titik tiga di kanan atas.</li>
                <li>
                  Pilih &ldquo;Instal aplikasi&rdquo; atau &ldquo;Tambahkan ke
                  layar utama&rdquo;.
                </li>
              </ol>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Pertanyaan Umum (FAQ)
          </h2>
          <div className="mt-3 divide-y divide-border-studio">
            {FAQS.map((item) => (
              <div key={item.q} className="py-3.5 first:pt-1 last:pb-1">
                <h3 className="text-sm font-semibold text-text-primary">
                  {item.q}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {reportUrl && (
          <div className="rounded-2xl border border-border-studio bg-bg-card p-5 text-center">
            <p className="text-xs text-text-secondary">
              Menemukan data model atau interval yang keliru?
            </p>
            <a
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              Laporkan data keliru
            </a>
          </div>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border-studio pt-4 text-xs text-text-muted">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="hover:text-text-primary">
              Aplikasi
            </Link>
            <Link href="/privasi" className="hover:text-text-primary">
              Privasi
            </Link>
            <Link href="/sumber" className="hover:text-text-primary">
              Sumber Data
            </Link>
          </div>
          <span>RawatMotor · mrfdl</span>
        </footer>
      </div>
    </div>
  );
}
