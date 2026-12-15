"use client";

import { HelpCircle, X } from "lucide-react";

const INTERVAL_ROWS = [
  {
    part: "Oli Mesin",
    maticAir: "2.500 km / 2 bln",
    maticLiquid: "2.500 km / 2 bln",
    bebek: "2.500 km / 2 bln",
    sport: "2.500 km / 2 bln",
  },
  {
    part: "Oli Gardan",
    maticAir: "7.500 km / 6 bln",
    maticLiquid: "7.500 km / 6 bln",
    bebek: "—",
    sport: "—",
  },
  {
    part: "Servis CVT / Busi",
    maticAir: "8.000 km / 8 bln",
    maticLiquid: "8.000 km / 8 bln",
    bebek: "8.000 km / 8 bln",
    sport: "8.000 km / 8 bln",
  },
  {
    part: "Filter Udara",
    maticAir: "14.000 km / 12 bln",
    maticLiquid: "14.000 km / 12 bln",
    bebek: "14.000 km / 12 bln",
    sport: "14.000 km / 12 bln",
  },
  {
    part: "Kampas Rem Depan",
    maticAir: "14.000 km / 14 bln",
    maticLiquid: "14.000 km / 14 bln",
    bebek: "14.000 km / 14 bln",
    sport: "14.000 km / 14 bln",
  },
  {
    part: "Air Radiator",
    maticAir: "—",
    maticLiquid: "15.000 km / 15 bln",
    bebek: "—",
    sport: "15.000 km / 15 bln",
  },
  {
    part: "Kampas Rem Belakang",
    maticAir: "16.000 km / 16 bln",
    maticLiquid: "16.000 km / 16 bln",
    bebek: "16.000 km / 16 bln",
    sport: "16.000 km / 16 bln",
  },
  {
    part: "Rantai & Gir Set",
    maticAir: "—",
    maticLiquid: "—",
    bebek: "18.000 km / 18 bln",
    sport: "18.000 km / 18 bln",
  },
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
];

export function IntervalGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border border-border-studio bg-bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-bold text-text-primary">
              Panduan Interval Servis Standar Indonesia
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-bg-secondary hover:text-text-primary"
            aria-label="Tutup panduan interval"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5">
          <div className="overflow-hidden rounded-xl border border-border-studio">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-studio bg-bg-secondary text-text-secondary">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Komponen</th>
                  <th className="px-3.5 py-2.5 font-semibold">Matic Udara</th>
                  <th className="px-3.5 py-2.5 font-semibold">
                    Matic Radiator
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold">Bebek</th>
                  <th className="px-3.5 py-2.5 font-semibold">Sport</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-studio bg-bg-main">
                {INTERVAL_ROWS.map((row) => (
                  <tr key={row.part}>
                    <td className="px-3.5 py-2 font-semibold text-text-primary">
                      {row.part}
                    </td>
                    <td className="num-mono px-3.5 py-2 text-text-secondary">
                      {row.maticAir}
                    </td>
                    <td className="num-mono px-3.5 py-2 text-text-secondary">
                      {row.maticLiquid}
                    </td>
                    <td className="num-mono px-3.5 py-2 text-text-secondary">
                      {row.bebek}
                    </td>
                    <td className="num-mono px-3.5 py-2 text-text-secondary">
                      {row.sport}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
