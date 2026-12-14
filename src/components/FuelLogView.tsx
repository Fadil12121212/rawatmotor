"use client";

import { useState } from "react";
import { Fuel, Plus, Trash2 } from "lucide-react";
import { FUEL_PRICE_PRESETS } from "@/lib/presets";
import {
  formatDateID,
  formatNumber,
  formatRupiah,
  getTodayISO,
} from "@/lib/calculations";
import { FuelLog, FuelSegment } from "@/types/rawatmotor";

interface FuelLogViewProps {
  currentOdometer: number;
  fuelLogs: FuelLog[];
  segments: FuelSegment[];
  averageKmPerLiter: number | null;
  averageCostPerKm: number | null;
  onAddFuelLog: (log: FuelLog) => void;
  onDeleteFuelLog: (logId: string) => void;
}

export function FuelLogView({
  currentOdometer,
  fuelLogs,
  segments,
  averageKmPerLiter,
  averageCostPerKm,
  onAddFuelLog,
  onDeleteFuelLog,
}: FuelLogViewProps) {
  const [date, setDate] = useState(getTodayISO());
  const [odometer, setOdometer] = useState(String(currentOdometer));
  const [selectedPreset, setSelectedPreset] = useState(FUEL_PRICE_PRESETS[1].name);
  const [fuelType, setFuelType] = useState(FUEL_PRICE_PRESETS[1].name);
  const [pricePerLiter, setPricePerLiter] = useState(
    String(FUEL_PRICE_PRESETS[1].pricePerLiter)
  );
  const [totalCost, setTotalCost] = useState("50000");
  const [liters, setLiters] = useState(() =>
    (50000 / FUEL_PRICE_PRESETS[1].pricePerLiter).toFixed(2)
  );
  const [isFullTank, setIsFullTank] = useState(true);

  const handlePresetClick = (presetName: string, presetPrice: number) => {
    setSelectedPreset(presetName);
    setFuelType(presetName);
    setPricePerLiter(String(presetPrice));
    const costNum = Number(totalCost) || 0;
    if (presetPrice > 0 && costNum > 0) {
      setLiters((costNum / presetPrice).toFixed(2));
    }
  };

  const handleCostChange = (val: string) => {
    setTotalCost(val);
    const costNum = Number(val) || 0;
    const priceNum = Number(pricePerLiter) || 0;
    if (priceNum > 0) {
      setLiters((costNum / priceNum).toFixed(2));
    }
  };

  const handleLitersChange = (val: string) => {
    setLiters(val);
    const litersNum = Number(val) || 0;
    const priceNum = Number(pricePerLiter) || 0;
    if (priceNum > 0) {
      setTotalCost(String(Math.round(litersNum * priceNum)));
    }
  };

  const handlePriceChange = (val: string) => {
    setSelectedPreset("Manual");
    setPricePerLiter(val);
    const priceNum = Number(val) || 0;
    const costNum = Number(totalCost) || 0;
    if (priceNum > 0 && costNum > 0) {
      setLiters((costNum / priceNum).toFixed(2));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedOdo = Math.max(0, Math.round(Number(odometer) || currentOdometer));
    const parsedPrice = Math.max(0, Math.round(Number(pricePerLiter) || 0));
    const parsedLiters = Math.max(0.01, Math.round((Number(liters) || 0) * 100) / 100);
    const parsedTotal = Math.max(0, Math.round(Number(totalCost) || 0));

    onAddFuelLog({
      id: `fuel-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      date,
      odometer: parsedOdo,
      fuelType: fuelType.trim() || "BBM",
      pricePerLiter: parsedPrice,
      liters: parsedLiters,
      totalCost: parsedTotal,
      isFullTank,
    });
  };

  const recent6Segments = segments.slice(-6);
  const maxKmL = Math.max(
    1,
    ...recent6Segments.map((s) => s.kmPerLiter)
  );
  const sortedLogs = [...fuelLogs].sort(
    (a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-text-primary">
          Catatan BBM & Efisiensi Full-to-Full
        </h1>
        <p className="text-xs text-text-muted">
          Perhitungan konsumsi km/L hanya dihitung pada segmen antar pengisian
          Full Tank agar akurat.
        </p>
      </div>

      {/* Summary & SVG Chart */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4">
          <div className="rounded-xl border border-border-studio bg-bg-card p-4">
            <span className="text-xs font-medium text-text-secondary">
              Efisiensi Rata-rata
            </span>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="num-mono text-3xl font-bold text-accent">
                {averageKmPerLiter !== null
                  ? formatNumber(averageKmPerLiter, 1)
                  : "—"}
              </span>
              <span className="text-xs text-text-muted">km/L</span>
            </div>
            <p className="mt-1 text-[11px] text-text-muted">
              Berdasarkan {segments.length} siklus Full-to-Full
            </p>
          </div>

          <div className="rounded-xl border border-border-studio bg-bg-card p-4">
            <span className="text-xs font-medium text-text-secondary">
              Biaya BBM per Kilometer
            </span>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="num-mono text-3xl font-bold text-text-primary">
                {averageCostPerKm !== null
                  ? formatRupiah(averageCostPerKm)
                  : "—"}
              </span>
              <span className="text-xs text-text-muted">/ km</span>
            </div>
          </div>
        </div>

        {/* Pure SVG Bar Chart */}
        <div className="rounded-xl border border-border-studio bg-bg-card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary">
              Tren Efisiensi 6 Siklus Terakhir (km/L)
            </h2>
            <span className="text-[11px] text-text-muted">
              Metode Full-to-Full
            </span>
          </div>

          {recent6Segments.length === 0 ? (
            <div className="flex h-44 items-center justify-center rounded-lg border border-dashed border-border-studio text-xs text-text-muted">
              Catat minimal 2 pengisian Full Tank untuk melihat grafik efisiensi.
            </div>
          ) : (
            <svg
              viewBox="0 0 560 190"
              className="h-44 w-full overflow-visible"
              role="img"
              aria-label="Grafik tren efisiensi BBM km per liter"
            >
              {/* Baseline */}
              <line
                x1="20"
                y1="150"
                x2="540"
                y2="150"
                stroke="currentColor"
                className="text-border-studio"
                strokeWidth="1"
              />
              {recent6Segments.map((seg, idx) => {
                const slotW = 520 / recent6Segments.length;
                const barW = Math.min(48, slotW * 0.55);
                const x = 20 + idx * slotW + (slotW - barW) / 2;
                const barH = Math.max(12, (seg.kmPerLiter / (maxKmL * 1.15)) * 115);
                const y = 150 - barH;

                return (
                  <g key={seg.id}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx={6}
                      fill="#0F766E"
                    />
                    <text
                      x={x + barW / 2}
                      y={y - 8}
                      textAnchor="middle"
                      className="fill-text-primary text-[11px] font-semibold"
                      style={{ fontFamily: "var(--font-jetbrains-mono)" }}
                    >
                      {seg.kmPerLiter.toFixed(1)}
                    </text>
                    <text
                      x={x + barW / 2}
                      y="170"
                      textAnchor="middle"
                      className="fill-text-muted text-[10px]"
                    >
                      {formatDateID(seg.date).slice(0, 6)}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Add Fuel Log Form */}
      <section className="rounded-xl border border-border-studio bg-bg-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <Fuel className="h-4 w-4 text-accent" />
          <h2 className="text-base font-semibold text-text-primary">
            Catat Pengisian BBM
          </h2>
        </div>

        {/* Indonesian Fuel Price Presets */}
        <div className="mb-4">
          <span className="mb-2 block text-xs font-medium text-text-secondary">
            Preset Harga BBM Indonesia
          </span>
          <div className="flex flex-wrap gap-2">
            {FUEL_PRICE_PRESETS.map((preset) => {
              const active = selectedPreset === preset.name;
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    handlePresetClick(preset.name, preset.pricePerLiter)
                  }
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border-studio bg-bg-main text-text-secondary hover:bg-bg-secondary"
                  }`}
                >
                  {preset.name}{" "}
                  <span className="num-mono opacity-80">
                    {formatRupiah(preset.pricePerLiter)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Tanggal
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Odometer (km)
              </label>
              <input
                type="number"
                value={odometer}
                onChange={(e) => setOdometer(e.target.value)}
                min={0}
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Harga / Liter (Rp)
              </label>
              <input
                type="number"
                value={pricePerLiter}
                onChange={(e) => handlePriceChange(e.target.value)}
                min={1000}
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Total Bayar (Rp)
              </label>
              <input
                type="number"
                value={totalCost}
                onChange={(e) => handleCostChange(e.target.value)}
                min={1000}
                step={500}
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Jumlah Liter
              </label>
              <input
                type="number"
                value={liters}
                onChange={(e) => handleLitersChange(e.target.value)}
                min={0.1}
                step={0.01}
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                required
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-border-studio pt-4 sm:flex-row sm:items-center">
            <label className="inline-flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={isFullTank}
                onChange={(e) => setIsFullTank(e.target.checked)}
                className="h-4 w-4 rounded border-border-studio accent-accent"
              />
              <span className="text-xs font-medium text-text-primary">
                Isi Penuh (Full Tank)
              </span>
              <span className="text-[11px] text-text-muted">
                — Aktifkan untuk titik hitung efisiensi akurat
              </span>
            </label>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              <Plus className="h-4 w-4" />
              Simpan Catatan BBM
            </button>
          </div>
        </form>
      </section>

      {/* Fuel History Table */}
      <section className="overflow-hidden rounded-xl border border-border-studio bg-bg-card">
        <div className="border-b border-border-studio px-5 py-3.5">
          <h2 className="text-sm font-semibold text-text-primary">
            Riwayat Pengisian BBM ({sortedLogs.length})
          </h2>
        </div>

        {sortedLogs.length === 0 ? (
          <p className="p-6 text-center text-xs text-text-muted">
            Belum ada catatan pengisian BBM.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-studio bg-bg-secondary/60 text-text-secondary">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Tanggal</th>
                  <th className="px-4 py-2.5 font-semibold">Odometer</th>
                  <th className="px-4 py-2.5 font-semibold">Jenis BBM</th>
                  <th className="px-4 py-2.5 font-semibold">Liter</th>
                  <th className="px-4 py-2.5 font-semibold">Total</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-studio">
                {sortedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-bg-main/60">
                    <td className="num-mono px-4 py-2.5 text-text-primary">
                      {formatDateID(log.date)}
                    </td>
                    <td className="num-mono px-4 py-2.5 font-medium text-text-primary">
                      {formatNumber(log.odometer)} km
                    </td>
                    <td className="px-4 py-2.5 text-text-secondary">
                      {log.fuelType}
                    </td>
                    <td className="num-mono px-4 py-2.5 text-text-primary">
                      {formatNumber(log.liters, 2)} L
                    </td>
                    <td className="num-mono px-4 py-2.5 font-medium text-text-primary">
                      {formatRupiah(log.totalCost)}
                    </td>
                    <td className="px-4 py-2.5">
                      {log.isFullTank ? (
                        <span className="rounded bg-[#059669]/10 px-2 py-0.5 text-[11px] font-medium text-[#059669] dark:text-[#34D399]">
                          Full Tank
                        </span>
                      ) : (
                        <span className="rounded bg-bg-secondary px-2 py-0.5 text-[11px] text-text-muted">
                          Parsial
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteFuelLog(log.id)}
                        className="rounded p-1 text-text-muted hover:bg-[#E11D48]/10 hover:text-[#E11D48]"
                        aria-label="Hapus catatan BBM"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
