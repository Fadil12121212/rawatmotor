import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LAST_UPDATED_LABEL } from "@/lib/siteInfo";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | RawatMotor",
  description:
    "Penjelasan transparan tentang penyimpanan data lokal, foto motor, GPS rute, dan tanpa pelacak di aplikasi RawatMotor.",
  alternates: {
    canonical: "/privasi",
  },
  openGraph: {
    title: "Kebijakan Privasi | RawatMotor",
    description:
      "RawatMotor menyimpan data di perangkat Anda tanpa akun, tanpa server, dan tanpa skrip pelacak.",
    url: "/privasi",
    type: "article",
    locale: "id_ID",
  },
};

const STORAGE_KEYS = [
  {
    key: "rawatmotor_v2",
    desc: "Data utama motor Anda, komponen, riwayat servis, BBM, trip, dan pajak STNK.",
  },
  {
    key: "rawatmotor-demo",
    desc: "Data contoh terpisah untuk Mode Demo agar tidak bercampur dengan data Anda.",
  },
  {
    key: "rawatmotor-mode",
    desc: "Penanda mode yang sedang aktif ('demo' atau 'user').",
  },
  {
    key: "rawatmotor_v2_backup_fase4",
    desc: "Salinan cadangan otomatis satu kali dari data sebelum pembaruan versi aplikasi.",
  },
  {
    key: "rawatmotor-theme",
    desc: "Pilihan tampilan mode terang atau mode gelap.",
  },
  {
    key: "IndexedDB: rawatmotor_photos_db",
    desc: "Penyimpanan foto motor yang Anda unggah.",
  },
];

export default function PrivasiPage() {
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
            Privasi &amp; Penyimpanan Data
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Halaman ini menjelaskan secara apa adanya bagaimana RawatMotor
            memproses dan menyimpan data berdasarkan kode aplikasi yang berjalan
            di browser Anda.
          </p>
        </header>

        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Ringkasan Praktik Data
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-secondary">
            <li>
              <strong className="text-text-primary">
                Tersimpan di perangkat Anda:
              </strong>{" "}
              Seluruh catatan motor, riwayat servis, catatan BBM, dan foto
              disimpan di browser perangkat Anda dan tidak dikirim ke server
              kami.
            </li>
            <li>
              <strong className="text-text-primary">
                Tanpa akun, tanpa analitik, tanpa pelacak:
              </strong>{" "}
              RawatMotor tidak meminta login dan tidak memasang skrip analitik
              atau pelacak pihak ketiga.
            </li>
            <li>
              <strong className="text-text-primary">
                Foto &amp; berkas GPX diproses di perangkat:
              </strong>{" "}
              Pemrosesan foto (termasuk penghapusan latar berbasis piksel sudut)
              dan pembacaan berkas rute <code>.gpx</code> dilakukan seluruhnya
              di browser tanpa mengunggah berkas ke layanan luar.
            </li>
            <li>
              <strong className="text-text-primary">
                Lokasi GPS hanya saat Anda merekam rute:
              </strong>{" "}
              Izin lokasi hanya diminta jika Anda menekan tombol rekam rute
              Sunmori, dan titik koordinat hanya disimpan lokal di perangkat
              Anda.
            </li>
            <li>
              <strong className="text-text-primary">
                Font &amp; fitur Bagikan:
              </strong>{" "}
              Aset font disajikan dari paket aplikasi itu sendiri. Fitur{" "}
              <em>Bagikan</em> memakai dialog berbagi bawaan sistem operasi
              perangkat Anda hanya saat Anda menekan tombolnya.
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Daftar Kunci Penyimpanan di Browser
          </h2>
          <div className="mt-3 divide-y divide-border-studio">
            {STORAGE_KEYS.map((item) => (
              <div key={item.key} className="py-2.5 first:pt-1 last:pb-1">
                <div className="num-mono text-xs font-semibold text-accent">
                  {item.key}
                </div>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Cara Menghapus Data Anda
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            Jika Anda ingin menyimpan salinan data sebelum menghapus, gunakan
            tombol <strong>Ekspor .JSON</strong> di tab <strong>Struk</strong>{" "}
            terlebih dahulu. Untuk menghapus seluruh data dari perangkat, buka
            pengaturan browser Anda lalu pilih hapus data situs (
            <em>Clear site data</em>) untuk alamat RawatMotor.
          </p>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border-studio pt-4 text-xs text-text-muted">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="hover:text-text-primary">
              Aplikasi
            </Link>
            <Link href="/panduan" className="hover:text-text-primary">
              Panduan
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
