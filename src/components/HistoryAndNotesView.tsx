"use client";

import { useState } from "react";
import { ClipboardList, Database, Fuel, Plus, Route, Trash2 } from "lucide-react";
import {
  createUniqueId,
  formatDateID,
  getTodayISO,
} from "@/lib/calculations";
import {
  ComponentEvaluation,
  FuelLog,
  FuelSegment,
  RawatMotorStore,
  TripLog,
  Vehicle,
} from "@/types/rawatmotor";
import { MonthlyExpensePoint } from "@/lib/calculations";
import { ServiceHistoryView } from "@/components/ServiceHistoryView";
import { FuelLogView } from "@/components/FuelLogView";
import { InsightsAndToolsView } from "@/components/InsightsAndToolsView";

type SubSection = "service" | "trips" | "fuel" | "tools";

interface HistoryAndNotesViewProps {
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  healthScore: number;
  segments: FuelSegment[];
  averageKmPerLiter: number | null;
  averageCostPerKm: number | null;
  monthlyExpenses: MonthlyExpensePoint[];
  store: RawatMotorStore;
  onOpenMultiService: () => void;
  onDeleteServiceLog: (logId: string) => void;
  onAddTrip: (trip: TripLog) => void;
  onDeleteTrip: (tripId: string) => void;
  onAddFuelLog: (log: FuelLog) => void;
  onDeleteFuelLog: (logId: string) => void;
  onExportBackup: () => void;
  onImportBackup: (imported: RawatMotorStore) => void;
  onClearSampleOrReset: () => void;
}

export function HistoryAndNotesView({
  vehicle,
  evaluations,
  healthScore,
  segments,
  averageKmPerLiter,
  averageCostPerKm,
  monthlyExpenses,
  store,
  onOpenMultiService,
  onDeleteServiceLog,
  onAddTrip,
  onDeleteTrip,
  onAddFuelLog,
  onDeleteFuelLog,
  onExportBackup,
  onImportBackup,
  onClearSampleOrReset,
}: HistoryAndNotesViewProps) {
  const [section, setSection] = useState<SubSection>("service");

  const [tripTitle, setTripTitle] = useState("");
  const [tripDistance, setTripDistance] = useState("");
  const [tripDuration, setTripDuration] = useState("");

  const sortedTrips = [...(vehicle.tripLogs ?? [])].sort(
    (a, b) => b.date.localeCompare(a.date) || b.endOdometer - a.endOdometer
  );

  const handleTripSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dist = Math.max(1, Math.round(Number(tripDistance) || 0));
    const dur = Math.max(1, Math.round(Number(tripDuration) || 1));
    if (dist <= 0) return;

    const avgSpeed = Math.round((dist / (dur / 60)) * 10) / 10;
    const startOdo = vehicle.currentOdometer;

    onAddTrip({
      id: createUniqueId("trip"),
      date: getTodayISO(),
      title: tripTitle.trim() || "Perjalanan Harian",
      distanceKm: dist,
      durationMinutes: dur,
      avgSpeedKmh: avgSpeed,
      startOdometer: startOdo,
      endOdometer: startOdo + dist,
    });

    setTripTitle("");
    setTripDistance("");
    setTripDuration("");
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation pills */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-studio bg-bg-card p-2">
        {[
          {
            id: "service" as SubSection,
            label: "Riwayat Servis",
            icon: ClipboardList,
          },
          { id: "trips" as SubSection, label: "Trip Logger", icon: Route },
          { id: "fuel" as SubSection, label: "Catatan BBM (km/L)", icon: Fuel },
          {
            id: "tools" as SubSection,
            label: "Analitik, Diagnosa & Backup",
            icon: Database,
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-accent text-white"
                  : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {section === "service" && (
        <ServiceHistoryView
          vehicle={vehicle}
          evaluations={evaluations}
          healthScore={healthScore}
          onOpenMultiService={onOpenMultiService}
          onDeleteServiceLog={onDeleteServiceLog}
        />
      )}

      {section === "trips" && (
        <div className="space-y-5">
          <div>
            <h1 className="text-xl font-bold text-text-primary">
              Catatan Perjalanan (Trip Logger)
            </h1>
            <p className="text-xs text-text-muted">
              Catat jarak & durasi perjalanan untuk memperbarui odometer dan
              menghitung kecepatan rata-rata secara otomatis.
            </p>
          </div>

          <section className="rounded-xl border border-border-studio bg-bg-card p-5">
            <form
              onSubmit={handleTripSubmit}
              className="grid grid-cols-1 gap-3 sm:grid-cols-12"
            >
              <input
                type="text"
                value={tripTitle}
                onChange={(e) => setTripTitle(e.target.value)}
                placeholder="Nama rute (misal: Komuter Kantor / Touring)"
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
          </section>

          <section className="rounded-xl border border-border-studio bg-bg-card p-5">
            <h2 className="mb-3 text-sm font-semibold text-text-primary">
              Daftar Perjalanan ({sortedTrips.length})
            </h2>
            {sortedTrips.length === 0 ? (
              <p className="py-6 text-center text-xs text-text-muted">
                Belum ada perjalanan yang dicatat.
              </p>
            ) : (
              <div className="space-y-2">
                {sortedTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border-studio bg-bg-main px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-text-primary">
                        {trip.title}
                      </div>
                      <div className="num-mono mt-0.5 text-[11px] text-text-muted">
                        {formatDateID(trip.date)} · {trip.distanceKm} km ·{" "}
                        {trip.durationMinutes} mnt · {trip.avgSpeedKmh} km/j (
                        {trip.startOdometer} → {trip.endOdometer} km)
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
      )}

      {section === "fuel" && (
        <FuelLogView
          currentOdometer={vehicle.currentOdometer}
          fuelLogs={vehicle.fuelLogs}
          segments={segments}
          averageKmPerLiter={averageKmPerLiter}
          averageCostPerKm={averageCostPerKm}
          onAddFuelLog={onAddFuelLog}
          onDeleteFuelLog={onDeleteFuelLog}
        />
      )}

      {section === "tools" && (
        <InsightsAndToolsView
          monthlyExpenses={monthlyExpenses}
          store={store}
          onExportBackup={onExportBackup}
          onImportBackup={onImportBackup}
          onClearSampleOrReset={onClearSampleOrReset}
        />
      )}
    </div>
  );
}
