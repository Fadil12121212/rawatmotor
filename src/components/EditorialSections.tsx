"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const INTERVAL_GROUPS = [
  {
    group: "Paling Sering (< 10.000 km)",
    rows: [
      {
        part: "Oli Mesin",
        maticAir: "2.500 km",
        maticLiquid: "2.500 km",
        bebek: "2.500 km",
        sport: "2.500 km",
      },
      {
        part: "Oli Gardan / Transmisi",
        maticAir: "7.500 km",
        maticLiquid: "7.500 km",
        bebek: "—",
        sport: "—",
      },
      {
        part: "Servis & Bersih CVT",
        maticAir: "8.000 km",
        maticLiquid: "8.000 km",
        bebek: "—",
        sport: "—",
      },
      {
        part: "Busi Standar",
        maticAir: "8.000 km",
        maticLiquid: "8.000 km",
        bebek: "8.000 km",
        sport: "8.000 km",
      },
    ],
  },
  {
    group: "Menengah (10.000 – 20.000 km)",
    rows: [
      {
        part: "Filter Udara",
        maticAir: "14.000 km",
        maticLiquid: "14.000 km",
        bebek: "14.000 km",
        sport: "14.000 km",
      },
      {
        part: "Kampas Rem Depan",
        maticAir: "14.000 km",
        maticLiquid: "14.000 km",
        bebek: "14.000 km",
        sport: "14.000 km",
      },
      {
        part: "Air Radiator / Coolant",
        maticAir: "—",
        maticLiquid: "15.000 km",
        bebek: "—",
        sport: "15.000 km",
      },
      {
        part: "Kampas Rem Belakang",
        maticAir: "16.000 km",
        maticLiquid: "16.000 km",
        bebek: "16.000 km",
        sport: "16.000 km",
      },
      {
        part: "Rantai & Gir Set",
        maticAir: "—",
        maticLiquid: "—",
        bebek: "18.000 km",
        sport: "18.000 km",
      },
    ],
  },
  {
    group: "Jangka Panjang & Berdasarkan Waktu",
    rows: [
      {
        part: "Aki / Baterai MF",
        maticAir: "20.000 km / 20 bln",
        maticLiquid: "20.000 km / 20 bln",
        bebek: "20.000 km / 20 bln",
        sport: "20.000 km / 20 bln",
      },
      {
        part: "Ban Depan & Belakang",
        maticAir: "22.000 km / 24 bln",
        maticLiquid: "22.000 km / 24 bln",
        bebek: "22.000 km / 24 bln",
        sport: "22.000 km / 24 bln",
      },
      {
        part: "V-Belt & Roller CVT",
        maticAir: "24.000 km / 24 bln",
        maticLiquid: "24.000 km / 24 bln",
        bebek: "—",
        sport: "—",
      },
      {
        part: "Minyak Rem DOT 3/4",
        maticAir: "24.000 km / 24 bln",
        maticLiquid: "24.000 km / 24 bln",
        bebek: "24.000 km / 24 bln",
        sport: "24.000 km / 24 bln",
      },
      {
        part: "Kampas Kopling Set",
        maticAir: "—",
        maticLiquid: "—",
        bebek: "—",
        sport: "28.000 km / 28 bln",
      },
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: "Berapa km sekali sebaiknya ganti oli mesin motor?",
    a: "Untuk pemakaian harian di kondisi lalu lintas padat Indonesia, interval aman oli mesin berada di kisaran 2.500 km atau maksimal setiap 2 bulan sekali — mana yang tercapai lebih dulu.",
  },
  {
    q: "Kalau motor jarang dipakai, apakah tetap harus servis?",
    a: "Ya. Oli mesin, minyak rem, air radiator, dan aki tetap mengalami penurunan kualitas akibat oksidasi serta kelembapan seiring waktu. Itu sebabnya RawatMotor memakai sistem pemicu ganda (Dual-Trigger): kilometer dan kalender bulan.",
  },
  {
    q: "Apa bedanya perawatan motor matic dan motor manual/kopling?",
    a: "Motor matic membutuhkan servis pembersihan ruang CVT tiap 8.000 km, penggantian oli gardan tiap 7.500 km, serta V-Belt & roller tiap 24.000 km. Motor bebek atau sport manual fokus pada penyetelan dan penggantian rantai-gir set tiap 18.000 km serta kampas kopling pada motor sport.",
  },
  {
    q: "Apakah data motor saya aman dan bisa dipakai offline di bengkel?",
    a: "Seluruh data tersimpan langsung di peramban perangkat Anda (localStorage) dan dapat dicadangkan ke file .JSON kapan saja. Dengan Service Worker PWA, RawatMotor tetap terbuka meski sinyal di area bengkel lemah.",
  },
];

export function EditorialSections() {
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <div id="interval-faq" className="space-y-8">
      {/* Empathy Story Block */}
      <section className="rounded-2xl border border-border-studio bg-bg-card p-6 sm:p-8">
        <div className="mx-auto max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-widest text-accent">
            MENGAPA RAWATMOTOR ADA
          </span>
          <h2 className="editorial-heading mt-2 text-2xl font-extrabold text-text-primary sm:text-3xl">
            Pernah kepikiran gak?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            Setiap pagi, motormu selalu siap menemani — menembus macet, hujan,
            dan panas aspal tanpa banyak mengeluh. Kita sering kali baru ingat
            bengkel saat tarikan mulai bergetar, rem berdecit, atau mesin
            mendadak mogok di tengah jalan.
          </p>

          {storyExpanded && (
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-text-secondary">
              <p>
                Padahal komponen motor tidak rusak dalam semalam. Oli yang
                mengental, kampas rem yang menipis, hingga V-belt yang mulai
                retak sebenarnya memberi sinyal jauh-jauh hari — kita hanya
                sering lupa kapan terakhir kali menggantinya.
              </p>
              <p className="font-semibold text-text-primary">
                Sekarang giliranmu menjaga balik. Catat sekali, dan biarkan
                RawatMotor mengingatkan sebelum terlambat.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setStoryExpanded((prev) => !prev)}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline"
          >
            {storyExpanded ? "Tutup cerita" : "Baca selengkapnya"}
            {storyExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </section>

      {/* Indonesian Service Interval Reference Table */}
      <section className="rounded-2xl border border-border-studio bg-bg-card p-5 sm:p-7">
        <div className="mb-5">
          <span className="text-[11px] font-bold uppercase tracking-widest text-accent">
            REFERENSI STANDAR INDONESIA
          </span>
          <h2 className="editorial-heading mt-1 text-2xl font-extrabold text-text-primary">
            Tabel Interval Servis Motor
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Jadwal acuan untuk 4 klasifikasi sepeda motor yang otomatis
            diterapkan saat Anda mendaftarkan motor baru.
          </p>
        </div>

        <div className="space-y-5">
          {INTERVAL_GROUPS.map((grp) => (
            <div
              key={grp.group}
              className="overflow-hidden rounded-xl border border-border-studio"
            >
              <div className="border-b border-border-studio bg-bg-secondary px-4 py-2 text-xs font-bold text-text-primary">
                {grp.group}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border-studio bg-bg-main text-text-muted">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Komponen</th>
                      <th className="px-4 py-2.5 font-semibold">
                        Matic Air-Cooled
                      </th>
                      <th className="px-4 py-2.5 font-semibold">
                        Matic Liquid-Cooled
                      </th>
                      <th className="px-4 py-2.5 font-semibold">Bebek</th>
                      <th className="px-4 py-2.5 font-semibold">
                        Sport Kopling
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-studio bg-bg-card">
                    {grp.rows.map((r) => (
                      <tr key={r.part} className="hover:bg-bg-main/50">
                        <td className="px-4 py-2.5 font-semibold text-text-primary">
                          {r.part}
                        </td>
                        <td className="num-mono px-4 py-2.5 text-text-secondary">
                          {r.maticAir}
                        </td>
                        <td className="num-mono px-4 py-2.5 text-text-secondary">
                          {r.maticLiquid}
                        </td>
                        <td className="num-mono px-4 py-2.5 text-text-secondary">
                          {r.bebek}
                        </td>
                        <td className="num-mono px-4 py-2.5 text-text-secondary">
                          {r.sport}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="rounded-2xl border border-border-studio bg-bg-card p-5 sm:p-7">
        <div className="mb-4">
          <span className="text-[11px] font-bold uppercase tracking-widest text-accent">
            TANYA JAWAB
          </span>
          <h2 className="editorial-heading mt-1 text-2xl font-extrabold text-text-primary">
            Pertanyaan Umum Pengendara
          </h2>
        </div>

        <div className="divide-y divide-border-studio rounded-xl border border-border-studio bg-bg-main">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 text-left text-xs font-bold text-text-primary sm:text-sm"
                >
                  <span>{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-accent" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-text-muted" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
