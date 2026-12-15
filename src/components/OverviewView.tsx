"use client";

import { useState } from "react";
import {
  ArrowRight,
  ClipboardCheck,
  Download,
  Gauge,
  Plus,
  Route,
  ShieldAlert,
  Trash2,
  Wrench,
} from "lucide-react";
import {
  createUniqueId,
  formatDateID,
  formatNumber,
  formatRupiah,
  getCriticalBrakeAlerts,
  getTodayISO,
} from "@/lib/calculations";
import { generateWearReceiptPNG } from "@/lib/certificateCanvas";
import { ComponentEvaluation, TripLog, Vehicle } from "@/types/rawatmotor";
import {
  StatusBadge,
  getStatusBarColor,
  getStatusTextColor,
} from "@/components/StatusBadge";
import { MotorcycleSchematic } from "@/components/MotorcycleSchematic";

interface OverviewViewProps {
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  healthScore: number;
  dailyKm: number;
  isDynamicDailyKm: boolean;
  onUpdateOdometer: (newOdometer: number, note?: string) => void;
  onAddTrip: (trip: TripLog) => void;
  onDeleteTrip: (tripId: string) => void;
  onQuickService: (componentId: string) => void;
  onOpenWorkshopHandoff: () => void;
  onNavigateToComponents: () => void;
}

export function OverviewView({
  vehicle,
  evaluations,
  healthScore,
  dailyKm,
  isDynamicDailyKm,
  onUpdateOdometer,
  onAddTrip,
  onDeleteTrip,
  onQuickService,
  onOpenWorkshopHandoff,
  onNavigateToComponents,
}: OverviewViewProps) {
  const [odoInput, setOdoInput] = useState(String(vehicle.currentOdometer));
  const [pendingRollbackValue, setPendingRollbackValue] = useState<
    number | null
  >(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [tripTitle, setTripTitle] = useState("");
  const [tripDistance, setTripDistance] = useState("");
  const [tripDuration, setTripDuration] = useState("");

  const overdueCount = evaluations.filter(
    (e) => e.status === "Terlewat"
  ).length;
  const soonCount = evaluations.filter(
    (e) => e.status === "Segera Ganti"
  ).length;
  const criticalBrakes = getCriticalBrakeAlerts(evaluations);

  const nearestPriorities = [...evaluations]
    .sort((a, b) => b.maxRatio - a.maxRatio)
    .slice(0, 4);

  const recentTrips = [...(vehicle.tripLogs ?? [])]
    .sort((a, b) => b.date.localeCompare(a.date) || b.endOdometer - a.endOdometer)
    .slice(0, 4);

  const handleTripSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dist = Math.max(1, Math.round(Number(tripDistance) || 0));
    const dur = Math.max(1, Math.round(Number(tripDuration) || 1));
    if (dist <= 0) return;

    const avgSpeed = Math.round((dist / (dur / 60)) * 10) / 10;
    const startOdo = vehicle.currentOdometer;
    const endOdo = startOdo + dist;

    onAddTrip({
      id: createUniqueId("trip"),
      date: getTodayISO(),
      title: tripTitle.trim() || "Perjalanan Harian",
      distanceKm: dist,
      durationMinutes: dur,
      avgSpeedKmh: avgSpeed,
      startOdometer: startOdo,
      endOdometer: endOdo,
    });

    setOdoInput(String(endOdo));
    setTripTitle("");
    setTripDistance("");
    setTripDuration("");
  };

  const verdict =
    healthScore >= 75
      ? {
          label: "Siap Jalan",
          textClass: "text-[#059669] dark:text-[#34D399]",
          badgeClass:
            "border-[#059669]/30 bg-[#059669]/10 text-[#059669] dark:text-[#34D399]",
        }
      : healthScore >= 45
      ? {
          label: "Periksa Segera",
          textClass: "text-[#D97706] dark:text-[#FBBF24]",
          badgeClass:
            "border-[#D97706]/30 bg-[#D97706]/10 text-[#B45309] dark:text-[#FBBF24]",
        }
      : {
          label: "Perlu Servis",
          textClass: "text-[#E11D48] dark:text-[#FB7185]",
          badgeClass:
            "border-[#E11D48]/30 bg-[#E11D48]/10 text-[#E11D48] dark:text-[#FB7185]",
        };

  const handleQuickAdd = (delta: number) => {
    const next = vehicle.currentOdometer + delta;
    setOdoInput(String(next));
    setPendingRollbackValue(null);
    onUpdateOdometer(next, `Tambah cepat +${delta} km`);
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
      parsed < vehicle.currentOdometer
        ? "Koreksi odometer manual"
        : "Pembaruan odometer"
    );
    setFeedbackMsg(`Odometer diperbarui ke ${formatNumber(parsed)} km.`);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  return (
    <div className="space-y-5">
      {/* Safety-First Brake Alert (<= 20% remaining) */}
      {criticalBrakes.length > 0 && (
        <section
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl bg-[#E11D48] px-5 py-3.5 text-white sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <h2 className="text-sm font-bold">
                Peringatan Keselamatan Pengereman
              </h2>
              <p className="mt-0.5 text-xs text-white/90">
                {criticalBrakes
                  .map((b) => `${b.component.name} (${b.remainingPct}%)`)
                  .join(", ")}{" "}
                di ambang kritis (&le; 20%). Segera periksa sebelum berkendara.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onQuickService(criticalBrakes[0].component.id)}
            className="shrink-0 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#E11D48] hover:bg-white/90"
          >
            Catat Ganti Rem
          </button>
        </section>
      )}

      {/* Top Row: Diagnostic Health Verdict + Quick Actions */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-border-studio bg-bg-card p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-border-studio bg-bg-main">
            <span className={`num-mono text-2xl font-bold ${verdict.textClass}`}>
              {healthScore}%
            </span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-xs font-bold ${verdict.badgeClass}`}
              >
                {verdict.label}
              </span>
              <span className="text-xs text-text-muted">
                {vehicle.name} · {vehicle.plateNumber}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-text-secondary">
              {overdueCount > 0 || soonCount > 0 ? (
                <>
                  <strong className="num-mono text-text-primary">
                    {overdueCount}
                  </strong>{" "}
                  terlewat,{" "}
                  <strong className="num-mono text-text-primary">
                    {soonCount}
                  </strong>{" "}
                  segera ganti · rata-rata{" "}
                  <span className="num-mono">
                    {formatNumber(dailyKm, 1)} km/hari
                  </span>{" "}
                  ({isDynamicDailyKm ? "dinamis" : "estimasi"})
                </>
              ) : (
                <>
                  Seluruh komponen utama dalam kondisi aman · rata-rata{" "}
                  <span className="num-mono">
                    {formatNumber(dailyKm, 1)} km/hari
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenWorkshopHandoff}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <ClipboardCheck className="h-4 w-4" />
            Mode Bengkel
          </button>
          <button
            type="button"
            onClick={() =>
              generateWearReceiptPNG(vehicle, evaluations, healthScore)
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-studio bg-bg-main px-3.5 py-2 text-xs font-semibold text-text-primary hover:bg-bg-secondary"
          >
            <Download className="h-4 w-4 text-accent" />
            Unduh Struk (.PNG)
          </button>
        </div>
      </section>

      {/* Main 2-Column Diagnostic Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Interactive Motorcycle Anatomy Inspector */}
        <div className="lg:col-span-7">
          <MotorcycleSchematic
            evaluations={evaluations}
            healthScore={healthScore}
            onQuickService={onQuickService}
          />
        </div>

        {/* Right: Quick Odometer Control + Priority Components */}
        <div className="space-y-5 lg:col-span-5">
          {/* Quick Odometer Control */}
          <section className="rounded-xl border border-border-studio bg-bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-muted">
                <Gauge className="h-4 w-4 text-accent" />
                <span>Odometer Terkini</span>
              </div>
              <span className="num-mono text-2xl font-bold text-text-primary">
                {formatNumber(vehicle.currentOdometer)}{" "}
                <span className="text-xs font-medium text-text-secondary">
                  km
                </span>
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {[10, 25, 50].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => handleQuickAdd(delta)}
                  className="num-mono inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-border-studio bg-bg-secondary px-2.5 py-1.5 text-xs font-semibold text-text-primary transition-colors hover:border-accent hover:bg-accent/10 hover:text-accent"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {delta} km
                </button>
              ))}
            </div>

            <form onSubmit={handleManualSubmit} className="mt-2.5 space-y-2">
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
                  className="num-mono min-w-0 flex-1 rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm font-semibold text-text-primary outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Update
                </button>
              </div>

              {pendingRollbackValue !== null && (
                <p className="rounded-lg border border-[#D97706]/40 bg-[#D97706]/10 px-3 py-2 text-[11px] text-[#B45309] dark:text-[#FBBF24]">
                  Angka{" "}
                  <strong className="num-mono">
                    {formatNumber(pendingRollbackValue)} km
                  </strong>{" "}
                  lebih kecil dari saat ini. Klik Update lagi untuk konfirmasi.
                </p>
              )}

              {feedbackMsg && (
                <p className="text-xs font-medium text-[#059669] dark:text-[#34D399]">
                  {feedbackMsg}
                </p>
              )}
            </form>
          </section>

          {/* Priority Components */}
          <section className="rounded-xl border border-border-studio bg-bg-card p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text-primary">
                Komponen Prioritas
              </h2>
              <button
                type="button"
                onClick={onNavigateToComponents}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
              >
                Semua ({evaluations.length})
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {nearestPriorities.map((ev) => (
                <div
                  key={ev.component.id}
                  className="rounded-lg border border-border-studio bg-bg-main p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-text-primary">
                      {ev.component.name}
                    </span>
                    <StatusBadge status={ev.status} />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span
                      className={`font-medium ${getStatusTextColor(
                        ev.status
                      )}`}
                    >
                      {ev.triggerLabel}
                    </span>
                    <span className="num-mono text-text-muted">
                      Est. {formatRupiah(ev.component.estimatedCost)}
                    </span>
                  </div>

                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg-secondary">
                      <div
                        className={`h-full rounded-full ${getStatusBarColor(
                          ev.status
                        )}`}
                        style={{ width: `${Math.max(4, ev.remainingPct)}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickService(ev.component.id)}
                      className="inline-flex items-center gap-1 rounded border border-border-studio bg-bg-card px-2 py-1 text-[11px] font-semibold text-accent hover:border-accent hover:bg-accent/10"
                    >
                      <Wrench className="h-3 w-3" />
                      Ganti
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Trip Logger */}
      <section className="rounded-xl border border-border-studio bg-bg-card p-5">
        <div className="mb-3 flex items-center gap-2">
          <Route className="h-4 w-4 text-accent" />
          <div>
            <h2 className="text-sm font-semibold text-text-primary">
              Trip Logger
            </h2>
            <p className="text-xs text-text-muted">
              Catat rute, jarak, &amp; durasi untuk otomatis memperbarui
              odometer dan kecepatan rata-rata.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleTripSubmit}
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
        >
          <input
            type="text"
            value={tripTitle}
            onChange={(e) => setTripTitle(e.target.value)}
            placeholder="Nama rute (misal: Komuter Kantor / Sunmori)"
            className="rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent sm:col-span-5"
          />
          <input
            type="number"
            value={tripDistance}
            onChange={(e) => setTripDistance(e.target.value)}
            min={1}
            placeholder="Jarak (km)"
            className="num-mono rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent sm:col-span-3"
            required
          />
          <input
            type="number"
            value={tripDuration}
            onChange={(e) => setTripDuration(e.target.value)}
            min={1}
            placeholder="Durasi (menit)"
            className="num-mono rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent sm:col-span-2"
            required
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-white hover:bg-accent-hover sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" />
            Catat Trip
          </button>
        </form>

        {recentTrips.length > 0 && (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {recentTrips.map((trip) => (
              <div
                key={trip.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-text-primary">
                    {trip.title}
                  </div>
                  <div className="num-mono mt-0.5 text-[11px] text-text-muted">
                    {formatDateID(trip.date)} · {trip.distanceKm} km ·{" "}
                    {trip.durationMinutes} mnt · {trip.avgSpeedKmh} km/j
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteTrip(trip.id)}
                  className="rounded p-1 text-text-muted hover:bg-[#E11D48]/10 hover:text-[#E11D48]"
                  aria-label={`Hapus trip ${trip.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
