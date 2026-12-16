import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Wrench } from "lucide-react";
import { formatPlainModelTag } from "@/lib/bikeModels";
import {
  getBikeModelBySlug,
  getRelatedBikeModels,
  getScheduleForModel,
  getValidBikeModels,
} from "@/lib/serviceScheduleData";
import { DATA_SOURCE_SUMMARY } from "@/lib/siteInfo";

export function generateStaticParams() {
  const { valid } = getValidBikeModels();
  return valid.map((m) => ({ slug: m.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const model = getBikeModelBySlug(slug);
  if (!model) {
    return {
      title: "Model Tidak Ditemukan | RawatMotor",
    };
  }
  const bundle = getScheduleForModel(model);
  return {
    title: bundle.metadataTitle,
    description: bundle.metadataDescription,
    alternates: {
      canonical: `/jadwal-servis/${model.id}`,
    },
    openGraph: {
      title: bundle.metadataTitle,
      description: bundle.metadataDescription,
      url: `/jadwal-servis/${model.id}`,
      type: "article",
      locale: "id_ID",
    },
  };
}

export default async function ModelSchedulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const model = getBikeModelBySlug(slug);
  if (!model) {
    notFound();
  }

  const bundle = getScheduleForModel(model);
  const related = getRelatedBikeModels(model, 5);
  const fullName = `${model.brand} ${model.modelName}`;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: bundle.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/jadwal-servis"
              className="inline-flex items-center gap-1.5 rounded-full border border-border-studio bg-bg-card px-3.5 py-1.5 text-xs font-semibold text-text-primary hover:border-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Semua Model</span>
            </Link>
            <Link
              href="/"
              className="rounded-full border border-border-studio bg-bg-card px-3.5 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary"
            >
              Aplikasi
            </Link>
          </div>
          <span className="text-xs text-text-muted">{bundle.plainTag}</span>
        </div>

        {/* Hero Model Header */}
        <header className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-accent">
                {model.brand} · {bundle.plainTag}
              </div>
              <h1 className="editorial-heading mt-1 text-2xl font-bold text-text-primary">
                Jadwal Servis {fullName}
              </h1>
              <p className="mt-1.5 text-xs text-text-secondary">
                {model.specs.engineConfig || model.driveType} · Penggerak{" "}
                {model.driveType}
              </p>
            </div>
            <Link
              href={`/?model=${model.id}`}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#0F766E] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#115E59]"
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Buka di RawatMotor</span>
            </Link>
          </div>
        </header>

        {/* Oil & OEM Specs */}
        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Rekomendasi Oli &amp; Spesifikasi Acuan
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border-studio bg-bg-main p-3">
              <div className="text-[11px] font-medium text-text-muted">
                Oli &amp; JASO
              </div>
              <div className="num-mono mt-0.5 text-xs font-bold text-text-primary">
                {bundle.oilRec.sae} · {bundle.oilRec.jaso}
              </div>
              <div className="num-mono text-[11px] text-text-secondary">
                Takaran: {bundle.oilRec.capacity}
              </div>
            </div>
            <div className="rounded-xl border border-border-studio bg-bg-main p-3">
              <div className="text-[11px] font-medium text-text-muted">
                Ban Depan / Belakang
              </div>
              <div className="num-mono mt-0.5 text-xs font-bold text-text-primary">
                {model.specs.frontTire} / {model.specs.rearTire}
              </div>
              <div className="num-mono text-[11px] text-text-secondary">
                Tekanan: {model.specs.tirePressureSolo || model.specs.tirePressure}
              </div>
            </div>
            <div className="rounded-xl border border-border-studio bg-bg-main p-3">
              <div className="text-[11px] font-medium text-text-muted">
                Busi &amp; BBM Acuan
              </div>
              <div className="num-mono mt-0.5 text-xs font-bold text-text-primary">
                {model.specs.sparkPlug || "-"}
              </div>
              <div className="num-mono text-[11px] text-text-secondary">
                {model.specs.recommendedRon || "-"}
              </div>
            </div>
          </div>
        </section>

        {/* Component Table */}
        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Tabel Interval Komponen ({bundle.components.length} Item)
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-studio text-text-muted">
                  <th className="py-2 pr-3 font-semibold">Nama Komponen</th>
                  <th className="px-3 py-2 font-semibold">Kategori</th>
                  <th className="px-3 py-2 font-semibold">Interval KM</th>
                  <th className="py-2 pl-3 font-semibold">Interval Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-studio">
                {bundle.components.map((comp) => (
                  <tr key={comp.id}>
                    <td className="py-2.5 pr-3 font-semibold text-text-primary">
                      {comp.name}
                    </td>
                    <td className="px-3 py-2.5 text-text-secondary">
                      {comp.category}
                    </td>
                    <td className="num-mono px-3 py-2.5 font-medium text-text-primary">
                      {comp.intervalKm.toLocaleString("id-ID")} km
                    </td>
                    <td className="num-mono py-2.5 pl-3 text-text-secondary">
                      {comp.intervalMonths} bulan
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Model Notes */}
        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Catatan Khusus {fullName}
          </h2>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-text-secondary">
            {bundle.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>

        {/* Model-Specific FAQ (matches JSON-LD) */}
        <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
          <h2 className="text-base font-bold text-text-primary">
            Tanya Jawab {fullName}
          </h2>
          <div className="mt-3 divide-y divide-border-studio">
            {bundle.faqs.map((faq) => (
              <div key={faq.q} className="py-3 first:pt-1 last:pb-1">
                <h3 className="text-xs font-bold text-text-primary">{faq.q}</h3>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Disclaimer */}
        <div className="rounded-xl border border-border-studio bg-bg-card px-4 py-3 text-xs leading-relaxed text-text-secondary">
          {DATA_SOURCE_SUMMARY}{" "}
          <Link href="/sumber" className="font-semibold text-accent underline">
            Sumber Data &amp; Batasan
          </Link>
        </div>

        {/* 5 Related Models */}
        {related.length > 0 && (
          <section className="rounded-2xl border border-border-studio bg-bg-card p-6">
            <h2 className="text-base font-bold text-text-primary">
              Model Sejenis Lainnya
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/jadwal-servis/${rel.id}`}
                  className="rounded-xl border border-border-studio bg-bg-main px-3.5 py-2.5 text-xs transition-colors hover:border-accent"
                >
                  <div className="font-semibold text-text-primary">
                    {rel.brand} {rel.modelName}
                  </div>
                  <div className="text-[11px] text-text-muted">
                    {formatPlainModelTag(rel)}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
