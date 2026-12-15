"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Fuel,
  Plus,
  Route,
  Trash2,
  Upload,
} from "lucide-react";
import { FUEL_PRICE_PRESETS } from "@/lib/presets";
import {
  createUniqueId,
  formatDateID,
  formatNumber,
  formatRupiah,
  getTodayISO,
} from "@/lib/calculations";
import {
  ShareCardFormat,
  downloadShareCardPNG,
  renderShareCardCanvas,
} from "@/lib/shareCardCanvas";
import {
  ComponentEvaluation,
  FuelLog,
  RawatMotorStore,
  TripLog,
  Vehicle,
} from "@/types/rawatmotor";

const SHARE_FORMATS: { id: ShareCardFormat; label: string }[] = [
  { id: "card-only", label: "Hanya Kartu" },
  { id: "with-backdrop", label: "Dengan Latar 9:16" },
  { id: "transparent-sticker", label: "Stiker Transparan" },
  { id: "route-decal", label: "Decal Rute" },
  { id: "wear-receipt", label: "Struk Keausan Kertas" },
  { id: "transparent-wear-receipt", label: "Struk Transparan" },
];

interface TripShareStudioProps {
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  bikePhotoDataUrl: string | null;
  averageKmPerLiter: number | null;
  averageCostPerKm: number | null;
  onAddTrip: (trip: TripLog) => void;
  onDeleteTrip: (tripId: string) => void;
  onAddFuelLog: (log: FuelLog) => void;
  onExportBackup: () => void;
  onImportBackup: (imported: RawatMotorStore) => void;
}

export function TripShareStudio({
  vehicle,
  evaluations,
  bikePhotoDataUrl,
  averageKmPerLiter,
  averageCostPerKm,
  onAddTrip,
  onDeleteTrip,
  onAddFuelLog,
  onExportBackup,
  onImportBackup,
}: TripShareStudioProps) {
  const [tripTitle, setTripTitle] = useState("");
  const [tripDistance, setTripDistance] = useState("");
  const [tripDuration, setTripDuration] = useState("");

  // Fuel compact form
  const [fuelType, setFuelType] = useState(FUEL_PRICE_PRESETS[1].name);
  const [pricePerLiter, setPricePerLiter] = useState(
    String(FUEL_PRICE_PRESETS[1].pricePerLiter)
  );
  const [fuelCost, setFuelCost] = useState("50000");
  const [isFullTank, setIsFullTank] = useState(true);
  const [fuelFeedback, setFuelFeedback] = useState<string | null>(null);

  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFormat, setSelectedFormat] =
    useState<ShareCardFormat>("wear-receipt");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const trips = useMemo(
    () =>
      [...(vehicle.tripLogs ?? [])].sort(
        (a, b) => b.date.localeCompare(a.date) || b.endOdometer - a.endOdometer
      ),
    [vehicle.tripLogs]
  );
  const [selectedTripId, setSelectedTripId] = useState<string>(
    trips[0]?.id ?? ""
  );

  const activeTrip: TripLog = useMemo(
    () =>
      trips.find((t) => t.id === selectedTripId) ??
      trips[0] ?? {
        id: "preview-trip",
        date: getTodayISO(),
        title: "Perjalanan Harian",
        distanceKm: 24,
        durationMinutes: 42,
        avgSpeedKmh: 34.3,
        startOdometer: Math.max(0, vehicle.currentOdometer - 24),
        endOdometer: vehicle.currentOdometer,
      },
    [trips, selectedTripId, vehicle.currentOdometer]
  );

  useEffect(() => {
    if (canvasRef.current) {
      renderShareCardCanvas(
        canvasRef.current,
        selectedFormat,
        vehicle,
        activeTrip,
        evaluations,
        bikePhotoDataUrl
      );
    }
  }, [selectedFormat, vehicle, activeTrip, evaluations, bikePhotoDataUrl]);

  const handleTripSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dist = Math.max(1, Math.round(Number(tripDistance) || 0));
    const dur = Math.max(1, Math.round(Number(tripDuration) || 1));
    if (dist <= 0) return;

    const avgSpeed = Math.round((dist / (dur / 60)) * 10) / 10;
    const startOdo = vehicle.currentOdometer;
    const newTrip: TripLog = {
      id: createUniqueId("trip"),
      date: getTodayISO(),
      title: tripTitle.trim() || "Perjalanan Harian",
      distanceKm: dist,
      durationMinutes: dur,
      avgSpeedKmh: avgSpeed,
      startOdometer: startOdo,
      endOdometer: startOdo + dist,
    };

    onAddTrip(newTrip);
    setSelectedTripId(newTrip.id);
    setTripTitle("");
    setTripDistance("");
    setTripDuration("");
  };

  const handleFuelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Math.max(1000, Math.round(Number(pricePerLiter) || 12100));
    const total = Math.max(1000, Math.round(Number(fuelCost) || 50000));
    const liters = Math.round((total / price) * 100) / 100;

    onAddFuelLog({
      id: createUniqueId("fuel"),
      date: getTodayISO(),
      odometer: vehicle.currentOdometer,
      fuelType,
      pricePerLiter: price,
      liters,
      totalCost: total,
      isFullTank,
    });
    setFuelFeedback(`${formatNumber(liters, 2)} L ${fuelType} dicatat`);
    setTimeout(() => setFuelFeedback(null), 2500);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RawatMotorStore;
        if (!parsed || parsed.version !== 2 || !Array.isArray(parsed.vehicles)) {
          setBackupMsg("Format JSON tidak valid");
          return;
        }
        onImportBackup(parsed);
        setBackupMsg(`${parsed.vehicles.length} motor dipulihkan`);
      } catch {
        setBackupMsg("Gagal membaca file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const isTransparent =
    selectedFormat === "transparent-sticker" ||
    selectedFormat === "route-decal" ||
    selectedFormat === "transparent-wear-receipt";

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Column (5): Trip Logger + Fuel Full-to-Full + Backup JSON */}
      <div className="space-y-5 lg:col-span-5">
        {/* Compact Trip Logger */}
        <form
          onSubmit={handleTripSubmit}
          className="space-y-3 rounded-2xl border border-border-studio bg-bg-card p-5"
        >
          <div className="flex items-center gap-2">
            <Route className="h-4 w-4 text-[#0F766E]" />
            <h2 className="text-sm font-bold text-text-primary">
              Catat Perjalanan
            </h2>
          </div>

          <input
            type="text"
            value={tripTitle}
            onChange={(e) => setTripTitle(e.target.value)}
            placeholder="Rute"
            className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              value={tripDistance}
              onChange={(e) => setTripDistance(e.target.value)}
              min={1}
              placeholder="Jarak (km)"
              className="num-mono rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              required
            />
            <input
              type="number"
              value={tripDuration}
              onChange={(e) => setTripDuration(e.target.value)}
              min={1}
              placeholder="Durasi (menit)"
              className="num-mono rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              required
            />
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            Simpan Trip
          </button>

          {trips.length > 0 && (
            <div className="space-y-1.5 border-t border-border-studio pt-3">
              {trips.slice(0, 3).map((t) => {
                const active = activeTrip.id === t.id;
                return (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${
                      active
                        ? "border-accent bg-accent/10 font-semibold text-accent"
                        : "border-border-studio bg-bg-main text-text-secondary"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTripId(t.id)}
                      className="min-w-0 flex-1 truncate text-left"
                    >
                      {t.title} ·{" "}
                      <span className="num-mono">{t.distanceKm} km</span> ·{" "}
                      {formatDateID(t.date)}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTrip(t.id)}
                      className="ml-2 text-text-muted hover:text-[#E11D48]"
                      aria-label={`Hapus ${t.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </form>

        {/* Compact Fuel Full-to-Full */}
        <form
          onSubmit={handleFuelSubmit}
          className="space-y-3 rounded-2xl border border-border-studio bg-bg-card p-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Fuel className="h-4 w-4 text-[#0F766E]" />
              <h2 className="text-sm font-bold text-text-primary">
                Catatan BBM
              </h2>
            </div>
            <span className="num-mono text-xs font-bold text-accent">
              {averageKmPerLiter !== null
                ? `${formatNumber(averageKmPerLiter, 1)} km/L`
                : "— km/L"}
              {averageCostPerKm !== null
                ? ` · ${formatRupiah(averageCostPerKm)}/km`
                : ""}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FUEL_PRICE_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setFuelType(p.name);
                  setPricePerLiter(String(p.pricePerLiter));
                }}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                  fuelType === p.name
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border-studio bg-bg-main text-text-secondary"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              value={fuelCost}
              onChange={(e) => setFuelCost(e.target.value)}
              min={1000}
              step={500}
              placeholder="Nominal (Rp)"
              className="num-mono rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              required
            />
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs font-semibold text-text-primary">
              <input
                type="checkbox"
                checked={isFullTank}
                onChange={(e) => setIsFullTank(e.target.checked)}
                className="accent-accent"
              />
              Full Tank
            </label>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="submit"
              className="flex-1 rounded-lg border border-border-studio bg-bg-main py-2 text-xs font-semibold text-text-primary hover:border-accent hover:text-accent"
            >
              Simpan BBM
            </button>
            {fuelFeedback && (
              <span className="text-[11px] font-medium text-[#059669]">
                {fuelFeedback}
              </span>
            )}
          </div>
        </form>

        {/* Export / Import JSON */}
        <div className="flex items-center gap-2 rounded-2xl border border-border-studio bg-bg-card p-4">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border-studio bg-bg-main py-2 text-xs font-semibold text-text-primary hover:border-accent"
          >
            <Download className="h-3.5 w-3.5 text-accent" />
            Ekspor .JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border-studio bg-bg-main py-2 text-xs font-semibold text-text-primary hover:border-accent"
          >
            <Upload className="h-3.5 w-3.5 text-accent" />
            Impor .JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          {backupMsg && (
            <span className="text-[11px] font-medium text-accent">
              {backupMsg}
            </span>
          )}
        </div>
      </div>

      {/* Right Column (7): Live 6-Format PNG Preview + 1-Click Download */}
      <div className="flex flex-col justify-between rounded-2xl border border-border-studio bg-bg-card p-5 lg:col-span-7">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {SHARE_FORMATS.map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              onClick={() => setSelectedFormat(fmt.id)}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                selectedFormat === fmt.id
                  ? "border-accent bg-accent text-white"
                  : "border-border-studio bg-bg-main text-text-secondary hover:text-text-primary"
              }`}
            >
              {fmt.label}
            </button>
          ))}
        </div>

        <div
          className={`flex h-96 items-center justify-center overflow-hidden rounded-xl border border-border-studio p-3 ${
            isTransparent
              ? "bg-zinc-800 bg-[radial-gradient(#52525b_1px,transparent_1px)] [background-size:12px_12px]"
              : "bg-bg-main"
          }`}
        >
          <canvas
            ref={canvasRef}
            className="max-h-full max-w-full object-contain"
          />
        </div>

        <button
          type="button"
          onClick={() =>
            downloadShareCardPNG(
              selectedFormat,
              vehicle,
              activeTrip,
              evaluations,
              bikePhotoDataUrl
            )
          }
          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent py-2.5 text-xs font-bold text-white hover:bg-accent-hover"
        >
          <Download className="h-4 w-4" />
          Unduh PNG
        </button>
      </div>
    </div>
  );
}
