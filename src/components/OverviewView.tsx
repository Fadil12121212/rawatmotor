"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Fuel,
  Gauge,
  HeartPulse,
  Plus,
  Wallet,
  Wrench,
} from "lucide-react";
import {
  formatDateID,
  formatNumber,
  formatRupiah,
} from "@/lib/calculations";
import { ComponentEvaluation, Vehicle } from "@/types/rawatmotor";
import {
  StatusBadge,
  getStatusBarColor,
  getStatusTextColor,
} from "@/components/StatusBadge";

interface OverviewViewProps {
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  healthScore: number;
  dailyKm: number;
  isDynamicDailyKm: boolean;
  averageKmPerLiter: number | null;
  upcomingCost60Days: number;
  onUpdateOdometer: (newOdometer: number, note?: string) => void;
  onQuickService: (componentId: string) => void;
  onNavigateToComponents: () => void;
}

export function OverviewView({
  vehicle,
  evaluations,
  healthScore,
  dailyKm,
  isDynamicDailyKm,
  averageKmPerLiter,
  upcomingCost60Days,
  onUpdateOdometer,
  onQuickService,
  onNavigateToComponents,
}: OverviewViewProps) {
  const [odoInput, setOdoInput] = useState(String(vehicle.currentOdometer));
  const [tripNote, setTripNote] = useState("");
  const [pendingRollbackValue, setPendingRollbackValue] = useState<
    number | null
  >(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const attentionCount = evaluations.filter(
    (e) => e.status === "Segera Ganti" || e.status === "Terlewat"
  ).length;
  const overdueCount = evaluations.filter(
    (e) => e.status === "Terlewat"
  ).length;

  const nearestPriorities = [...evaluations]
    .sort((a, b) => b.maxRatio - a.maxRatio)
    .slice(0, 4);

  const handleQuickAdd = (delta: number) => {
    const next = vehicle.currentOdometer + delta;
    setOdoInput(String(next));
    setPendingRollbackValue(null);
    onUpdateOdometer(next, tripNote.trim() || `Tambah cepat +${delta} km`);
    setTripNote("");
    setFeedbackMsg(`Odometer diperbarui ke ${formatNumber(next)} km.`);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.max(0, Math.round(Number(odoInput)));
    if (Number.isNaN(parsed)) return;

    if (parsed < vehicle.currentOdometer && pendingRollbackValue !== parsed) {
      setPendingRollbackValue(parsed);
      return;
    }

    setPendingRollbackValue(null);
    onUpdateOdometer(
      parsed,
      tripNote.trim() ||
        (parsed < vehicle.currentOdometer
          ? "Koreksi odometer manual"
          : "Pembaruan odometer")
    );
    setTripNote("");
    setFeedbackMsg(`Odometer diperbarui ke ${formatNumber(parsed)} km.`);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Interactive Odometer Control Card */}
      <section className="rounded-xl border border-border-studio bg-bg-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-text-muted">
              <Gauge className="h-4 w-4 text-accent" />
              <span>Odometer Terkini · {vehicle.plateNumber}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="num-mono text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
                {formatNumber(vehicle.currentOdometer)}
              </span>
              <span className="text-base font-medium text-text-secondary">
                km
              </span>
            </div>
            <p className="mt-2 text-xs text-text-secondary">
              Rata-rata jarak tempuh:{" "}
              <span className="num-mono font-semibold text-text-primary">
                {formatNumber(dailyKm, 1)} km/hari
              </span>{" "}
              <span className="text-text-muted">
                ({isDynamicDailyKm ? "dihitung otomatis dari riwayat" : "estimasi awal motor"})
              </span>
            </p>
          </div>

          <div className="w-full max-w-md space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {[10, 25, 50].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => handleQuickAdd(delta)}
                  className="num-mono inline-flex items-center gap-1 rounded-lg border border-border-studio bg-bg-secondary px-3 py-1.5 text-xs font-semibold text-text-primary transition-colors hover:border-accent hover:bg-accent/10 hover:text-accent"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {delta} km
                </button>
              ))}
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="number"
                  value={odoInput}
                  onChange={(e) => {
                    setOdoInput(e.target.value);
                    setPendingRollbackValue(null);
                  }}
                  min={0}
                  aria-label="Input odometer baru"
                  className="num-mono w-36 rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm font-medium text-text-primary outline-none focus:border-accent"
                />
                <input
                  type="text"
                  value={tripNote}
                  onChange={(e) => setTripNote(e.target.value)}
                  placeholder="Catatan trip singkat (opsional)"
                  className="min-w-0 flex-1 rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  Simpan
                </button>
              </div>

              {pendingRollbackValue !== null && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-[#D97706]/40 bg-[#D97706]/10 px-3 py-2 text-xs text-[#B45309] dark:text-[#FBBF24]">
                  <span>
                    Angka{" "}
                    <strong className="num-mono">
                      {formatNumber(pendingRollbackValue)} km
                    </strong>{" "}
                    lebih kecil dari odometer saat ini. Klik Simpan lagi untuk
                    konfirmasi koreksi.
                  </span>
                </div>
              )}

              {feedbackMsg && (
                <p className="text-xs font-medium text-[#059669] dark:text-[#34D399]">
                  {feedbackMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* 4 Key Metric Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border-studio bg-bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">
              Skor Kesehatan Motor
            </span>
            <HeartPulse className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span
              className={`num-mono text-2xl font-bold ${
                healthScore >= 75
                  ? "text-[#059669] dark:text-[#34D399]"
                  : healthScore >= 45
                  ? "text-[#D97706] dark:text-[#FBBF24]"
                  : "text-[#E11D48] dark:text-[#FB7185]"
              }`}
            >
              {healthScore}%
            </span>
            <span className="text-xs text-text-muted">rata-rata tertimbang</span>
          </div>
        </div>

        <div className="rounded-xl border border-border-studio bg-bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">
              Perlu Perhatian
            </span>
            <AlertTriangle className="h-4 w-4 text-[#D97706]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="num-mono text-2xl font-bold text-text-primary">
              {attentionCount}
            </span>
            <span className="text-xs text-text-muted">
              komponen ({overdueCount} terlewat)
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border-studio bg-bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">
              Efisiensi BBM Rata-rata
            </span>
            <Fuel className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="num-mono text-2xl font-bold text-text-primary">
              {averageKmPerLiter !== null
                ? formatNumber(averageKmPerLiter, 1)
                : "—"}
            </span>
            <span className="text-xs text-text-muted">
              {averageKmPerLiter !== null ? "km/L (Full-to-Full)" : "Butuh 2x Full Tank"}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border-studio bg-bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">
              Estimasi Biaya 60 Hari
            </span>
            <Wallet className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-2">
            <span className="num-mono text-2xl font-bold text-text-primary">
              {formatRupiah(upcomingCost60Days)}
            </span>
          </div>
        </div>
      </section>

      {/* Nearest Service Priorities */}
      <section className="rounded-xl border border-border-studio bg-bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Prioritas Servis Terdekat
            </h2>
            <p className="text-xs text-text-muted">
              Maksimal 4 komponen yang paling mendekati batas kilometer atau
              waktu.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateToComponents}
            className="inline-flex items-center gap-1 rounded-lg border border-border-studio px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
          >
            Semua Komponen
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {nearestPriorities.length === 0 ? (
          <p className="py-6 text-center text-sm text-text-muted">
            Belum ada komponen terdaftar untuk motor ini.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {nearestPriorities.map((ev) => (
              <div
                key={ev.component.id}
                className="flex flex-col justify-between rounded-xl border border-border-studio bg-bg-main p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">
                        {ev.component.name}
                      </h3>
                      <p className="text-xs text-text-muted">
                        {ev.component.category} · Est.{" "}
                        <span className="num-mono">
                          {formatRupiah(ev.component.estimatedCost)}
                        </span>
                      </p>
                    </div>
                    <StatusBadge status={ev.status} />
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className={`font-medium ${getStatusTextColor(ev.status)}`}>
                        {ev.triggerLabel}
                      </span>
                      <span className="num-mono font-semibold text-text-primary">
                        {ev.remainingPct}% sisa
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-bg-secondary">
                      <div
                        className={`h-full rounded-full transition-all ${getStatusBarColor(
                          ev.status
                        )}`}
                        style={{ width: `${Math.max(4, ev.remainingPct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border-studio pt-3">
                  <span className="text-[11px] text-text-muted">
                    Est. jatuh tempo:{" "}
                    <span className="num-mono font-medium text-text-secondary">
                      {formatDateID(ev.nextServiceDate)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuickService(ev.component.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Catat Ganti
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
