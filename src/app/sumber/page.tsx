import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  DATA_SOURCE_SUMMARY,
  LAST_UPDATED_LABEL,
  buildReportIssueUrl,
} from "@/lib/siteInfo";

export const metadata: Metadata = {
  title: "Sumber Data & Batasan | RawatMotor",
  description:
    "Penjelasan sifat panduan umum untuk interval servis komponen, spesifikasi motor, dan rekomendasi oli di RawatMotor.",
  alternates: {
    canonical: "/sumber",
  },
  openGraph: {
    title: "Sumber Data & Batasan | RawatMotor",
    description:
      "Penjelasan panduan umum interval servis dan rekomendasi oli di RawatMotor.",
    url: "/sumber",
    type: "article",
    locale: "id_ID",
  },
};

export default function SumberPage() {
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
            Sumber Data &amp; Batasan Panduan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            {DATA_SOURCE_SUMMARY}
          </p>
        </header>

        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Interval Servis &amp; Spesifikasi Komponen
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            Angka interval kilometer dan bulan bawaan pada masing-masing
            klasifikasi motor (matic, bebek, sport, trail, 2-tak, dan motor
            listrik) disusun sebagai titik awal pemantauan umum. Kondisi jalan,
            beban harian, kualitas bahan bakar, serta tahun produksi motor dapat
            memengaruhi jadwal penggantian yang sebenarnya. Anda dapat
            menyesuaikan interval setiap komponen kapan saja lewat menu{" "}
            <strong>Ubah Jadwal</strong>.
          </p>
        </section>

        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Rekomendasi Oli (JASO MB / MA2) &amp; Merek Suku Cadang
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            Keterangan spesifikasi oli seperti kekentalan (SAE) maupun standar
            JASO MB (kopling kering/matic) dan JASO MA/MA2 (kopling basah) serta
            daftar merek suku cadang ditampilkan sebagai panduan umum, bukan
            jaminan kecocokan mutlak untuk setiap tahun atau varian motor.
            Selalu periksa takaran, spesifikasi, dan anjuran pada buku manual
            pemilik atau konsultasikan dengan mekanik sebelum melakukan
            penggantian.
          </p>
        </section>

        {reportUrl && (
          <div className="rounded-2xl border border-border-studio bg-bg-card p-5 text-center">
            <p className="text-xs text-text-secondary">
              Menemukan spesifikasi model atau interval yang perlu diperbaiki?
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
            <Link href="/panduan" className="hover:text-text-primary">
              Panduan
            </Link>
            <Link href="/privasi" className="hover:text-text-primary">
              Privasi
            </Link>
          </div>
          <span>RawatMotor · mrfdl</span>
        </footer>
      </div>
    </div>
  );
}
