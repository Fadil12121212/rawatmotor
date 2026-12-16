import Link from "next/link";
import { RawatMotorApp } from "@/components/RawatMotorApp";

export default function HomePage() {
  const ssrIntro = (
    <section
      aria-label="Pengantar RawatMotor"
      className="min-h-screen bg-bg-main px-4 py-10 text-text-primary sm:px-6"
    >
      <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-border-studio bg-bg-card p-6 sm:p-8">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-accent">
            RawatMotor · mrfdl
          </div>
          <h1 className="editorial-heading text-2xl font-bold text-text-primary sm:text-3xl">
            Buku Servis Digital &amp; Inspektor Anatomi Motor Indonesia
          </h1>
          <p className="text-sm leading-relaxed text-text-secondary">
            Pantau jadwal ganti oli, rem, CVT, ban, dan pajak STNK untuk 80+
            model motor Indonesia langsung di perangkat Anda tanpa akun dan
            tetap bisa dibuka saat offline.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border-studio bg-bg-main p-4">
            <h2 className="text-sm font-bold text-text-primary">
              Jadwal Ganda KM &amp; Bulan
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Menghitung sisa umur 42 suku cadang dari jarak tempuh maupun
              waktu, mana yang tercapai lebih dulu.
            </p>
          </div>
          <div className="rounded-xl border border-border-studio bg-bg-main p-4">
            <h2 className="text-sm font-bold text-text-primary">
              Mode Bengkel
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Ringkasan kontras tinggi siap tunjuk ke mekanik beserta takaran
              oli, busi, aki, dan ukuran ban.
            </p>
          </div>
          <div className="rounded-xl border border-border-studio bg-bg-main p-4">
            <h2 className="text-sm font-bold text-text-primary">
              Sertifikat Rawat .PNG
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              Ekspor dan bagikan struk keausan serta sertifikat riwayat
              perawatan motor dalam format gambar .PNG.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/?mulai=1"
            className="inline-flex items-center rounded-full bg-[#0F766E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#115E59]"
          >
            Mulai
          </Link>
          <Link
            href="/jadwal-servis"
            className="inline-flex items-center rounded-full border border-border-studio bg-bg-main px-4 py-2 text-xs font-semibold text-text-primary hover:border-accent"
          >
            Jadwal Servis 80+ Motor
          </Link>
          <Link
            href="/panduan"
            className="inline-flex items-center rounded-full border border-border-studio bg-bg-main px-4 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary"
          >
            Panduan &amp; FAQ
          </Link>
        </div>
      </div>
    </section>
  );

  return <RawatMotorApp introSlot={ssrIntro} />;
}
