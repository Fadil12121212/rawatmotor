"use client";

import React, { useState } from "react";
import Link from "next/link";
import { buildReportIssueUrl } from "@/lib/siteInfo";
import {
  X,
  Droplets,
  CircleDot,
  CheckSquare,
  AlertTriangle,
  Check,
  RotateCcw,
  Award,
} from "lucide-react";

interface MotorGuideModalProps {
  open: boolean;
  onClose: () => void;
}

type GuideTab = "oli-bbm" | "ban-aki" | "merek" | "touring" | "darurat";

const TOURING_CHECKLIST = [
  {
    id: "ban",
    title: "Ban & Tekanan Angin",
    detail:
      "Cek alur ban (> 1 mm di atas TWI), tidak ada paku/retak, dan isi tekanan sesuai beban (solo vs boncengan).",
  },
  {
    id: "rem",
    title: "Kampas & Minyak Rem",
    detail:
      "Pastikan tuas rem padat, kampas tersisa > 1,5 mm, dan cairan di kaca intip master rem tidak keruh.",
  },
  {
    id: "oli",
    title: "Oli Mesin / Oli Samping",
    detail:
      "Cek dipstick oli berada di antara L–H dan berwarna layak; untuk 2-tak pastikan tangki oli samping terisi penuh.",
  },
  {
    id: "radiator",
    title: "Air Radiator (Coolant)",
    detail:
      "Untuk motor berpendingin cairan, pastikan level reservoir di antara Lower–Upper dan tidak ada rembesan selang.",
  },
  {
    id: "penggerak",
    title: "Rantai / CVT",
    detail:
      "Rantai manual jarak main 20–30 mm & terlumasi; motor matic bebas bunyi decit atau getar parah saat angkatan awal.",
  },
  {
    id: "kelistrikan",
    title: "Lampu, Sein & Klakson",
    detail:
      "Pastikan lampu utama jauh/dekat, lampu rem belakang, sein kiri-kanan, dan klakson berfungsi terang.",
  },
  {
    id: "surat",
    title: "STNK, SIM C & Toolkit",
    detail:
      "Bawa STNK & SIM C aktif, jas hujan, kunci busi/toolkit bawaan, dan tambal ban tubeless darurat jika perjalanan jauh.",
  },
];

export function MotorGuideModal({ open, onClose }: MotorGuideModalProps) {
  const [tab, setTab] = useState<GuideTab>("oli-bbm");
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  if (!open) return null;

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedCount = TOURING_CHECKLIST.filter((c) => checkedItems[c.id]).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border-studio bg-bg-card shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-text-primary">
              Panduan Dunia Motor Indonesia
            </h2>
            <p className="text-xs text-text-secondary">
              Referensi cepat oli, BBM, kode ban/aki, cek touring, dan darurat
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-bg-main text-text-secondary hover:text-text-primary md:h-8 md:w-8"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-border-studio bg-bg-main/60 px-5 py-3">
          {(
            [
              { id: "oli-bbm", label: "Oli & BBM", icon: Droplets },
              { id: "ban-aki", label: "Kode Ban & Aki", icon: CircleDot },
              { id: "merek", label: "Direktori Merek", icon: Award },
              {
                id: "touring",
                label: `Cek Touring (${checkedCount}/7)`,
                icon: CheckSquare,
              },
              { id: "darurat", label: "Darurat di Jalan", icon: AlertTriangle },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-accent text-white"
                    : "bg-bg-card text-text-secondary hover:text-text-primary border border-border-studio"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 text-xs">
          {tab === "oli-bbm" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border-studio bg-bg-main p-3.5">
                  <div className="font-bold text-text-primary">
                    JASO MB — Khusus Matic (Kopling Kering)
                  </div>
                  <p className="mt-1 text-text-secondary leading-relaxed">
                    Mengandung aditif penurun gesekan (friction modifier) untuk
                    efisiensi mesin matic.{" "}
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      Jangan dipakai di motor kopling basah (bebek/sport)
                    </span>{" "}
                    karena membuat kampas kopling selip.
                  </p>
                </div>
                <div className="rounded-xl border border-border-studio bg-bg-main p-3.5">
                  <div className="font-bold text-text-primary">
                    JASO MA / MA2 — Bebek & Sport (Kopling Basah)
                  </div>
                  <p className="mt-1 text-text-secondary leading-relaxed">
                    Dirancang agar pelat kopling basah tetap mencengkeram kuat
                    tanpa selip. Cocok untuk bebek, sport 4-tak, trail, dan oli
                    transmisi 2-tak.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border-studio bg-bg-card p-3.5">
                <div className="mb-2 font-bold text-text-primary">
                  Arti Viskositas SAE (Contoh: 10W-30 vs 10W-40)
                </div>
                <p className="text-text-secondary leading-relaxed">
                  Angka depan (<span className="num-mono font-semibold">10W</span>
                  ) menunjukkan kekentalan saat mesin dingin; angka belakang (
                  <span className="num-mono font-semibold">30 / 40</span>)
                  menunjukkan kekentalan pada suhu kerja panas. Mesin modern
                  Honda matic umumnya memakai{" "}
                  <span className="num-mono font-semibold">10W-30</span>,
                  sedangkan Yamaha/sport/jarak jauh sering memakai{" "}
                  <span className="num-mono font-semibold">10W-40</span> atau{" "}
                  <span className="num-mono font-semibold">10W-50</span>.
                </p>
              </div>

              <div className="overflow-hidden rounded-xl border border-border-studio">
                <table className="w-full text-left">
                  <thead className="bg-bg-main text-[11px] font-bold uppercase text-text-secondary">
                    <tr>
                      <th className="px-3.5 py-2.5">Rasio Kompresi</th>
                      <th className="px-3.5 py-2.5">Oktan (RON)</th>
                      <th className="px-3.5 py-2.5">Contoh BBM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-studio">
                    <tr>
                      <td className="num-mono px-3.5 py-2.5 font-semibold">
                        &lt; 10,0 : 1
                      </td>
                      <td className="num-mono px-3.5 py-2.5">RON 90</td>
                      <td className="px-3.5 py-2.5 text-text-secondary">
                        Pertalite (Bebek/Matic lama &amp; 2-Tak standar)
                      </td>
                    </tr>
                    <tr>
                      <td className="num-mono px-3.5 py-2.5 font-semibold">
                        10,0 – 11,5 : 1
                      </td>
                      <td className="num-mono px-3.5 py-2.5">RON 92</td>
                      <td className="px-3.5 py-2.5 text-text-secondary">
                        Pertamax / Shell Super / BP 92 (Sebagian besar matic &amp;
                        sport injeksi)
                      </td>
                    </tr>
                    <tr>
                      <td className="num-mono px-3.5 py-2.5 font-semibold">
                        11,6 – 12,5 : 1
                      </td>
                      <td className="num-mono px-3.5 py-2.5">RON 95</td>
                      <td className="px-3.5 py-2.5 text-text-secondary">
                        Pertamax Green 95 / Shell V-Power (Vario 160, NMAX
                        Turbo, R15 VVA, ZX-25R)
                      </td>
                    </tr>
                    <tr>
                      <td className="num-mono px-3.5 py-2.5 font-semibold">
                        &gt; 12,5 : 1
                      </td>
                      <td className="num-mono px-3.5 py-2.5">RON 98</td>
                      <td className="px-3.5 py-2.5 text-text-secondary">
                        Pertamax Turbo / Shell V-Power Nitro+
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "ban-aki" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-border-studio bg-bg-main p-3.5">
                <div className="font-bold text-text-primary">
                  Cara Membaca Kode Ukuran Ban (Contoh: 90/90-14 M/C 46P)
                </div>
                <ul className="mt-2 space-y-1.5 text-text-secondary">
                  <li>
                    • <span className="num-mono font-semibold text-text-primary">90</span>{" "}
                    = Lebar tapak ban dalam milimeter (90 mm).
                  </li>
                  <li>
                    • <span className="num-mono font-semibold text-text-primary">90</span>{" "}
                    = Aspek rasio tinggi dinding ban (90% dari 90 mm = 81 mm).
                  </li>
                  <li>
                    • <span className="num-mono font-semibold text-text-primary">14</span>{" "}
                    = Diameter velg dalam inci (Ring 14).
                  </li>
                  <li>
                    • <span className="num-mono font-semibold text-text-primary">46P</span>{" "}
                    = Indeks beban maksimal (46 = 170 kg) dan batas kecepatan
                    (P = 150 km/j).
                  </li>
                  <li>
                    • <span className="num-mono font-semibold text-text-primary">DOT 2425</span>{" "}
                    = Tahun produksi ban: minggu ke-24 tahun 2025. Usia aman
                    karet ban maksimal 4–5 tahun sejak produksi.
                  </li>
                </ul>
              </div>

              <div className="overflow-hidden rounded-xl border border-border-studio">
                <table className="w-full text-left">
                  <thead className="bg-bg-main text-[11px] font-bold uppercase text-text-secondary">
                    <tr>
                      <th className="px-3.5 py-2.5">Kode Aki</th>
                      <th className="px-3.5 py-2.5">Tegangan &amp; Kapasitas</th>
                      <th className="px-3.5 py-2.5">Umumnya Dipakai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-studio">
                    <tr>
                      <td className="num-mono px-3.5 py-2.5 font-semibold">
                        GTZ4V / YTZ4V
                      </td>
                      <td className="num-mono px-3.5 py-2.5">12V 3–3,5Ah</td>
                      <td className="px-3.5 py-2.5 text-text-secondary">
                        BeAT non-ISS, Mio M3, Supra X 125, Revo
                      </td>
                    </tr>
                    <tr>
                      <td className="num-mono px-3.5 py-2.5 font-semibold">
                        GTZ5S / YTZ5S
                      </td>
                      <td className="num-mono px-3.5 py-2.5">12V 3,5–4Ah</td>
                      <td className="px-3.5 py-2.5 text-text-secondary">
                        Vario 110, Scoopy lama, Vixion, Sonic, MX King
                      </td>
                    </tr>
                    <tr>
                      <td className="num-mono px-3.5 py-2.5 font-semibold">
                        GTZ6V / YTZ6V
                      </td>
                      <td className="num-mono px-3.5 py-2.5">12V 5Ah</td>
                      <td className="px-3.5 py-2.5 text-text-secondary">
                        Vario 125/160, PCX, ADV, Scoopy ISS, CB150R, CBR150R
                      </td>
                    </tr>
                    <tr>
                      <td className="num-mono px-3.5 py-2.5 font-semibold">
                        YTZ7V / GTZ7V
                      </td>
                      <td className="num-mono px-3.5 py-2.5">12V 6–7Ah</td>
                      <td className="px-3.5 py-2.5 text-text-secondary">
                        NMAX, Aerox, Lexi, XMAX, Vespa 150, Ninja 250
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "merek" && (
            <div className="space-y-3">
              <div className="text-text-secondary">
                Referensi merek suku cadang dan pelumas tepercaya di Indonesia
                berdasarkan tingkatan kebutuhan:
              </div>
              <div className="overflow-hidden rounded-xl border border-border-studio">
                <table className="w-full text-left">
                  <thead className="bg-bg-main text-[11px] font-bold uppercase text-text-secondary">
                    <tr>
                      <th className="px-3 py-2.5">Kategori</th>
                      <th className="px-3 py-2.5">Standar OEM</th>
                      <th className="px-3 py-2.5">Harian</th>
                      <th className="px-3 py-2.5">Touring / Performa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-studio">
                    <tr>
                      <td className="px-3 py-2.5 font-semibold text-text-primary">
                        Oli Matic (JASO MB)
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        AHM MPX 2 / SPX 2, Yamalube Matic
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Federal Matic, Shell AX7 Scooter, Enduro Matic
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Motul Scooter LE, X-TEN Ester, IPONE Scoot
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2.5 font-semibold text-text-primary">
                        Oli Sport/Bebek (MA2)
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        AHM MPX 1 / SPX 1, Yamalube Sport, Ecstar, KGO
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Shell AX7, Enduro 4T Racing, TOP 1 MC
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Motul 5100/7100, Shell Ultra, IPONE Katana
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2.5 font-semibold text-text-primary">
                        V-Belt &amp; Roller CVT
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        AHM / YGP, Bando
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Aspira, Federal Parts
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Gates Powerlink, Daytona, Dr. Pulley
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2.5 font-semibold text-text-primary">
                        Kampas Rem
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        AHM / YGP / SGP / KGP, Nissin
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Aspira, Federal Parts, Indoparts
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Elig Ceramic, Bendix General CT
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2.5 font-semibold text-text-primary">
                        Rantai &amp; Gir Set
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        AHM / YGP / KGP
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Indoparts, Aspira
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        SSS, DID O-Ring, RK Takasago
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2.5 font-semibold text-text-primary">
                        Ban Motor
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        IRC, Federal
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        FDR, Aspira Premio, Corsa
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        Maxxis Victra ST, Michelin, Pirelli, Battlax
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2.5 font-semibold text-text-primary">
                        Busi &amp; Aki 12V
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        NGK / Denso, GS Astra / Yuasa
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        NGK G-Power, Indobattery, Aspira
                      </td>
                      <td className="px-3 py-2.5 text-text-secondary">
                        NGK Iridium IX, Motobatt AGM
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "touring" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-text-primary">
                  Checklist 7 Titik Sebelum Berangkat ({checkedCount}/7 selesai)
                </span>
                {checkedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedItems({})}
                    className="inline-flex items-center gap-1 rounded-full bg-bg-main px-2.5 py-1 text-[11px] font-medium text-text-secondary hover:text-text-primary"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {TOURING_CHECKLIST.map((item, idx) => {
                  const done = Boolean(checkedItems[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCheck(item.id)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                        done
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : "border-border-studio bg-bg-card hover:bg-bg-main/60"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold ${
                          done
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-border-studio bg-bg-main text-text-muted"
                        }`}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                      </span>
                      <div>
                        <div
                          className={`font-semibold ${
                            done
                              ? "text-emerald-700 line-through dark:text-emerald-400"
                              : "text-text-primary"
                          }`}
                        >
                          {item.title}
                        </div>
                        <p className="mt-0.5 text-text-secondary leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "darurat" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3.5">
                <div className="font-bold text-rose-600 dark:text-rose-400">
                  1. Indikator Suhu / Overheat Menyala
                </div>
                <p className="mt-1 text-text-secondary leading-relaxed">
                  Segera menepi dan matikan mesin.{" "}
                  <span className="font-semibold text-text-primary">
                    Jangan langsung buka tutup radiator saat panas
                  </span>{" "}
                  karena uap bertekanan dapat menyembur. Tunggu 20–30 menit,
                  cek isi tangki reservoir, dan periksa apakah kipas radiator
                  berputar.
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                <div className="font-bold text-amber-700 dark:text-amber-400">
                  2. Rem Terasa Empuk / Blong di Turunan
                </div>
                <p className="mt-1 text-text-secondary leading-relaxed">
                  Kurangi kecepatan dengan engine brake (tahan gas tertutup)
                  atau rem belakang perlahan, lalu berhenti untuk mendinginkan
                  cakram dan kaliper. Jangan siram cakram panas dengan air
                  dingin karena piringan bisa melengkung.
                </p>
              </div>
              <div className="rounded-xl border border-border-studio bg-bg-main p-3.5">
                <div className="font-bold text-text-primary">
                  3. Motor Injeksi Susah Hidup / Aki Drop
                </div>
                <p className="mt-1 text-text-secondary leading-relaxed">
                  Putar kunci ON dan dengarkan dengungan pompa bensin 3 detik.
                  Jika lampu redup &amp; starter hanya bunyi &ldquo;tek&rdquo;,
                  tegangan aki di bawah 12V (untuk matic tanpa kick-starter,
                  perlu jumper aki paralel 12V).
                </p>
              </div>
              <div className="rounded-xl border border-border-studio bg-bg-main p-3.5">
                <div className="font-bold text-text-primary">
                  4. CVT Berdecit / V-Belt Putus di Jalan
                </div>
                <p className="mt-1 text-text-secondary leading-relaxed">
                  Jika mesin masih menyala namun motor tidak mau jalan sama
                  sekali, kemungkinan besar V-belt putus. Segera matikan mesin
                  agar serpihan belt tidak melilit seal puli depan atau merusak
                  kruk as.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-studio px-5 py-3 text-xs text-text-muted">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/jadwal-servis"
              onClick={onClose}
              className="font-medium text-accent hover:underline"
            >
              Jadwal Servis 80+ Motor
            </Link>
            <Link
              href="/panduan"
              onClick={onClose}
              className="font-medium text-text-secondary hover:text-text-primary"
            >
              Panduan &amp; FAQ
            </Link>
            <Link
              href="/privasi"
              onClick={onClose}
              className="font-medium text-text-secondary hover:text-text-primary"
            >
              Privasi
            </Link>
            <Link
              href="/sumber"
              onClick={onClose}
              className="font-medium text-text-secondary hover:text-text-primary"
            >
              Sumber Data
            </Link>
          </div>
          {(() => {
            const reportUrl = buildReportIssueUrl();
            if (!reportUrl) return null;
            return (
              <a
                href={reportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent hover:underline"
              >
                Laporkan data keliru
              </a>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
