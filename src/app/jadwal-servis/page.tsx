import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { formatPlainModelTag } from "@/lib/bikeModels";
import { getValidBikeModels } from "@/lib/serviceScheduleData";
import { DATA_SOURCE_SUMMARY } from "@/lib/siteInfo";

export const metadata: Metadata = {
  title: "Jadwal Servis 80+ Model Motor Indonesia | RawatMotor",
  description:
    "Daftar jadwal servis berkala per kilometer dan bulan untuk 80+ model motor Honda, Yamaha, Suzuki, Kawasaki, Vespa, dan motor listrik.",
  alternates: {
    canonical: "/jadwal-servis",
  },
  openGraph: {
    title: "Jadwal Servis 80+ Model Motor Indonesia | RawatMotor",
    description:
      "Daftar jadwal servis berkala per kilometer dan bulan untuk 80+ model motor di Indonesia.",
    url: "/jadwal-servis",
    type: "website",
    locale: "id_ID",
  },
};

export default function JadwalServisIndexPage() {
  const { valid } = getValidBikeModels();

  const grouped = new Map<string, typeof valid>();
  for (const model of valid) {
    const list = grouped.get(model.brand) ?? [];
    list.push(model);
    grouped.set(model.brand, list);
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-border-studio bg-bg-card px-3.5 py-1.5 text-xs font-semibold text-text-primary hover:border-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Aplikasi</span>
          </Link>
          <span className="num-mono text-xs text-text-muted">
            {valid.length} model tersedia
          </span>
        </div>

        <header className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h1 className="editorial-heading text-2xl font-bold text-text-primary">
            Indeks Jadwal Servis Motor Indonesia
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Pilih model motor di bawah untuk melihat tabel interval penggantian
            komponen (km &amp; bulan), spesifikasi oli acuan, serta membuka
            langsung di aplikasi RawatMotor.
          </p>
        </header>

        <div className="space-y-5">
          {Array.from(grouped.entries()).map(([brand, models]) => (
            <section
              key={brand}
              className="rounded-2xl border border-border-studio bg-bg-card p-5"
            >
              <div className="mb-3 flex items-center justify-between border-b border-border-studio pb-2">
                <h2 className="text-base font-bold text-text-primary">
                  {brand}
                </h2>
                <span className="num-mono text-xs text-text-muted">
                  {models.length} model
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {models.map((m) => (
                  <Link
                    key={m.id}
                    href={`/jadwal-servis/${m.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border-studio bg-bg-main px-3.5 py-2.5 text-xs transition-colors hover:border-accent"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-text-primary">
                        {m.brand} {m.modelName}
                      </div>
                      <div className="truncate text-[11px] text-text-muted">
                        {formatPlainModelTag(m)}
                      </div>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="rounded-xl border border-border-studio bg-bg-card px-4 py-3 text-xs leading-relaxed text-text-secondary">
          {DATA_SOURCE_SUMMARY}{" "}
          <Link href="/sumber" className="font-semibold text-accent underline">
            Baca selengkapnya di Sumber Data
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
