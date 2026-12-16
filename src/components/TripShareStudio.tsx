"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  FileUp,
  Fuel,
  Navigation,
  Plus,
  Route,
  Share2,
  Trash2,
  Upload,
} from "lucide-react";
import { FUEL_PRICE_PRESETS } from "@/lib/presets";
import {
  calculateVehicleTco,
  createUniqueId,
  formatDateID,
  formatNumber,
  formatRupiah,
  getTodayISO,
} from "@/lib/calculations";
import {
  computeTotalRouteDistanceKm,
  haversineKm,
  parseGpxText,
  simplifyRoutePoints,
} from "@/lib/gpxParser";
import {
  ShareCardFormat,
  downloadShareCardPNG,
  renderShareCardCanvas,
  shareShareCardPNG,
} from "@/lib/shareCardCanvas";
import { FormattedNumberInput } from "@/components/FormattedNumberInput";
import {
  exportFullBackupJson,
  importFullBackupJson,
} from "@/lib/storage";
import {
  ComponentEvaluation,
  FuelLog,
  RoutePoint,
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
  { id: "sertifikat-rawat", label: "Sertifikat Rawat" },
];

interface TripShareStudioProps {
  vehicle: Vehicle;
  allVehicles?: Vehicle[];
  evaluations: ComponentEvaluation[];
  bikePhotoDataUrl: string | null;
  isDemoMode?: boolean;
  averageKmPerLiter: number | null;
  averageCostPerKm: number | null;
  lastBackupAt: string | null;
  backupReminderActive: boolean;
  onAddTrip: (trip: TripLog) => void;
  onDeleteTrip: (tripId: string) => void;
  onAddFuelLog: (log: FuelLog) => void;
  onDeleteServiceLog: (logId: string) => void;
  onDeleteFuelLog: (logId: string) => void;
}

export function TripShareStudio({
  vehicle,
  allVehicles = [],
  evaluations,
  bikePhotoDataUrl,
  isDemoMode = false,
  averageKmPerLiter,
  averageCostPerKm,
  lastBackupAt,
  backupReminderActive,
  onAddTrip,
  onDeleteTrip,
  onAddFuelLog,
  onDeleteServiceLog,
  onDeleteFuelLog,
}: TripShareStudioProps) {
  const [tripTitle, setTripTitle] = useState("");
  const [tripDistance, setTripDistance] = useState("");
  const [tripDuration, setTripDuration] = useState("");
  const [recordedPoints, setRecordedPoints] = useState<RoutePoint[]>([]);
  const [recordedRouteName, setRecordedRouteName] = useState<
    string | undefined
  >(undefined);
  const [gpxFeedback, setGpxFeedback] = useState<string | null>(null);
  const [isRecordingGps, setIsRecordingGps] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const gpxInputRef = useRef<HTMLInputElement>(null);
  const gpsWatchIdRef = useRef<number | null>(null);
  const gpsStartMsRef = useRef<number | null>(null);

  const prevFuelOdo = useMemo(() => {
    if (!vehicle.fuelLogs || vehicle.fuelLogs.length === 0) return null;
    return Math.max(
      ...vehicle.fuelLogs.map((f) => f.odometerKm ?? f.odometer)
    );
  }, [vehicle.fuelLogs]);

  // Fuel compact form
  const [fuelType, setFuelType] = useState(FUEL_PRICE_PRESETS[1].name);
  const [pricePerLiter, setPricePerLiter] = useState(
    String(FUEL_PRICE_PRESETS[1].pricePerLiter)
  );
  const [fuelCost, setFuelCost] = useState<number>(50000);
  const [fuelLitersText, setFuelLitersText] = useState(() => {
    const l = Math.round((50000 / FUEL_PRICE_PRESETS[1].pricePerLiter) * 100) / 100;
    return String(l).replace(".", ",");
  });
  const [litersManuallyEdited, setLitersManuallyEdited] = useState(false);
  const [fuelOdometer, setFuelOdometer] = useState<number>(
    vehicle.currentOdometer
  );
  const [fuelDistance, setFuelDistance] = useState<number>(() =>
    prevFuelOdo !== null && vehicle.currentOdometer >= prevFuelOdo
      ? vehicle.currentOdometer - prevFuelOdo
      : 0
  );
  const [isFullTank, setIsFullTank] = useState(true);
  const [fuelFeedback, setFuelFeedback] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  const [backupStatus, setBackupStatus] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [historyTab, setHistoryTab] = useState<"servis" | "bbm">("servis");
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

  const tco = useMemo(() => calculateVehicleTco(vehicle), [vehicle]);

  const multiVehicleComparison = useMemo(() => {
    if (allVehicles.length < 2) return [];
    return allVehicles.map((v) => ({
      id: v.id,
      name: v.name,
      tco: calculateVehicleTco(v),
    }));
  }, [allVehicles]);

  useEffect(() => {
    return () => {
      if (
        gpsWatchIdRef.current !== null &&
        typeof navigator !== "undefined" &&
        "geolocation" in navigator
      ) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      }
    };
  }, []);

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
      void renderShareCardCanvas(
        canvasRef.current,
        selectedFormat,
        vehicle,
        activeTrip,
        evaluations,
        bikePhotoDataUrl,
        isDemoMode
      );
    }
  }, [selectedFormat, vehicle, activeTrip, evaluations, bikePhotoDataUrl, isDemoMode]);

  const applyParsedGpx = (text: string) => {
    const parsed = parseGpxText(text);
    setRecordedPoints(parsed.routePoints);
    setRecordedRouteName(parsed.routeName);
    setTripTitle(parsed.routeName);
    setTripDistance(String(Math.max(1, Math.round(parsed.distanceKm))));
    if (!tripDuration) {
      setTripDuration(
        String(Math.max(10, Math.round((parsed.distanceKm / 35) * 60)))
      );
    }
    setGpxFeedback(
      `GPX dimuat · ${formatNumber(parsed.distanceKm, 1)} km (${parsed.routePoints.length} titik)`
    );
  };

  const handleGpxFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      applyParsedGpx(text);
    } catch (err) {
      setGpxFeedback(
        err instanceof Error ? err.message : "Gagal membaca berkas GPX."
      );
    }
  };

  const handleLoadSampleGpx = async () => {
    try {
      const res = await fetch("/samples/sunmori-lembang.gpx");
      if (!res.ok) throw new Error("Gagal memuat rute contoh.");
      const text = await res.text();
      applyParsedGpx(text);
    } catch (err) {
      setGpxFeedback(
        err instanceof Error ? err.message : "Gagal memuat rute contoh."
      );
    }
  };

  const handleToggleGpsRecording = () => {
    if (isRecordingGps) {
      if (
        gpsWatchIdRef.current !== null &&
        typeof navigator !== "undefined" &&
        "geolocation" in navigator
      ) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      }
      gpsWatchIdRef.current = null;
      setIsRecordingGps(false);
      if (gpsStartMsRef.current) {
        const mins = Math.max(
          1,
          Math.round((Date.now() - gpsStartMsRef.current) / 60000)
        );
        setTripDuration(String(mins));
      }
      setGpsStatus(
        recordedPoints.length >= 2
          ? `Rekaman selesai · ${recordedPoints.length} titik`
          : "Rekaman dihentikan."
      );
      return;
    }

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsStatus("Browser tidak mendukung fitur lokasi GPS.");
      return;
    }

    setRecordedPoints([]);
    setRecordedRouteName("Rekam Sunmori GPS");
    setGpsStatus("Mencari sinyal GPS...");
    gpsStartMsRef.current = Date.now();
    setIsRecordingGps(true);

    gpsWatchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const pt: RoutePoint = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        setRecordedPoints((prev) => {
          const last = prev[prev.length - 1];
          if (last && haversineKm(last.lat, last.lon, pt.lat, pt.lon) < 0.01) {
            return prev;
          }
          const next = [...prev, pt];
          const distKm = computeTotalRouteDistanceKm(next);
          if (distKm > 0) {
            setTripDistance(String(Math.max(1, Math.round(distKm))));
          }
          setGpsStatus(
            `Merekam GPS · ${next.length} titik (${formatNumber(distKm, 1)} km)`
          );
          return next;
        });
      },
      (err) => {
        setIsRecordingGps(false);
        gpsWatchIdRef.current = null;
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus("Izin lokasi ditolak. Aktifkan GPS di pengaturan browser.");
        } else {
          setGpsStatus("Sinyal GPS tidak tersedia saat ini.");
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
  };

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
      routePoints:
        recordedPoints.length >= 2
          ? simplifyRoutePoints(recordedPoints, 120)
          : undefined,
      routeName: recordedRouteName,
    };

    onAddTrip(newTrip);
    setSelectedTripId(newTrip.id);
    setTripTitle("");
    setTripDistance("");
    setTripDuration("");
    setRecordedPoints([]);
    setRecordedRouteName(undefined);
    setGpxFeedback(null);
    setGpsStatus(null);
  };

  const handleFuelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const basePrice = Math.max(
      1000,
      Math.round(Number(pricePerLiter) || 12100)
    );
    const total = Math.max(1000, Math.round(fuelCost || 50000));
    const parsedLitersRaw = parseFloat(fuelLitersText.replace(",", "."));
    const liters =
      litersManuallyEdited &&
      !Number.isNaN(parsedLitersRaw) &&
      parsedLitersRaw > 0
        ? Math.round(parsedLitersRaw * 100) / 100
        : Math.round((total / basePrice) * 100) / 100;
    const effectivePrice =
      litersManuallyEdited && liters > 0
        ? Math.round(total / liters)
        : basePrice;
    const parsedOdo = Math.max(
      0,
      Math.round(fuelOdometer || vehicle.currentOdometer)
    );
    const parsedDist = Math.max(0, Math.round(fuelDistance || 0));

    onAddFuelLog({
      id: createUniqueId("fuel"),
      date: getTodayISO(),
      odometer: parsedOdo,
      odometerKm: parsedOdo,
      distanceKm: parsedDist > 0 ? parsedDist : undefined,
      fuelType,
      pricePerLiter: effectivePrice,
      liters,
      totalCost: total,
      isFullTank,
    });
    setFuelOdometer(parsedOdo);
    setFuelDistance(0);
    setLitersManuallyEdited(false);
    setFuelFeedback(`${formatNumber(liters, 2)} L ${fuelType} dicatat`);
    setTimeout(() => setFuelFeedback(null), 2500);
  };

  const handleExportClick = async () => {
    if (isExporting || isImporting) return;
    setIsExporting(true);
    setBackupStatus(null);
    try {
      const res = await exportFullBackupJson();
      setBackupStatus({
        type: "ok",
        text: `Cadangan tersimpan · ${res.vehicleCount} motor, ${res.photoCount} foto`,
      });
      setTimeout(() => setBackupStatus(null), 5000);
    } catch {
      setBackupStatus({
        type: "err",
        text: "Gagal mengekspor cadangan.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || isImporting || isExporting) return;

    setIsImporting(true);
    setBackupStatus(null);
    try {
      const res = await importFullBackupJson(file);
      setBackupStatus({
        type: "ok",
        text: `Data dipulihkan · ${res.vehicleCount} motor, ${res.photoCount} foto`,
      });
      setTimeout(() => setBackupStatus(null), 5000);
    } catch (err) {
      setBackupStatus({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Berkas bukan cadangan RawatMotor yang valid.",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const isTransparent =
    selectedFormat === "transparent-sticker" ||
    selectedFormat === "route-decal" ||
    selectedFormat === "transparent-wear-receipt";

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      {/* Left Column (5): Trip Logger + Fuel Full-to-Full + Backup JSON */}
      <div className="space-y-5 lg:col-span-5">
        {/* Compact Trip Logger */}
        <form
          onSubmit={handleTripSubmit}
          className="space-y-3 rounded-2xl border border-border-studio bg-bg-card p-5"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Route className="h-4 w-4 shrink-0 text-[#0F766E]" />
                <h2 className="text-sm font-bold leading-none text-text-primary">
                  Catat Perjalanan
                </h2>
              </div>
              <a
                href="/samples/sunmori-lembang.gpx"
                download="sunmori-lembang.gpx"
                className="shrink-0 text-[11px] font-medium leading-none text-text-muted underline underline-offset-2 hover:text-accent"
              >
                Unduh Sampel .GPX
              </a>
            </div>

            <div className="flex flex-wrap gap-2 sm:grid sm:grid-cols-3">
              <button
                type="button"
                onClick={() => gpxInputRef.current?.click()}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-full border border-border-studio bg-bg-main px-2 py-2 text-[11px] font-medium whitespace-nowrap text-text-secondary transition-colors hover:border-accent hover:text-accent xl:px-2.5 xl:text-xs"
              >
                <FileUp className="h-3.5 w-3.5 shrink-0" />
                <span>Impor .GPX</span>
              </button>
              <button
                type="button"
                onClick={handleToggleGpsRecording}
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-full border px-2 py-2 text-[11px] font-medium whitespace-nowrap transition-colors xl:px-2.5 xl:text-xs ${
                  isRecordingGps
                    ? "border-[#E11D48] bg-[#E11D48] text-white"
                    : "border-border-studio bg-bg-main text-text-secondary hover:border-accent hover:text-accent"
                }`}
              >
                <Navigation className="h-3.5 w-3.5 shrink-0" />
                <span>{isRecordingGps ? "Stop GPS" : "Rekam Sunmori"}</span>
              </button>
              <button
                type="button"
                onClick={handleLoadSampleGpx}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-full border border-border-studio bg-bg-main px-2 py-2 text-[11px] font-medium whitespace-nowrap text-text-secondary transition-colors hover:border-accent hover:text-accent xl:px-2.5 xl:text-xs"
              >
                <Route className="h-3.5 w-3.5 shrink-0" />
                <span>Coba Rute Contoh</span>
              </button>
              <input
                ref={gpxInputRef}
                type="file"
                accept=".gpx,application/gpx+xml,text/xml"
                onChange={handleGpxFile}
                className="hidden"
              />
            </div>
          </div>

          {(gpxFeedback || gpsStatus) && (
            <div className="text-[11px] font-medium text-[#0F766E]">
              {gpsStatus || gpxFeedback}
            </div>
          )}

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
                  if (!litersManuallyEdited && fuelCost > 0) {
                    const nextL =
                      Math.round((fuelCost / p.pricePerLiter) * 100) / 100;
                    setFuelLitersText(String(nextL).replace(".", ","));
                  }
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
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Odometer Saat Isi (km)
              </label>
              <FormattedNumberInput
                value={fuelOdometer}
                onChange={(num) => {
                  setFuelOdometer(num);
                  if (prevFuelOdo !== null) {
                    if (num >= prevFuelOdo) {
                      setFuelDistance(Math.round(num - prevFuelOdo));
                    } else {
                      setFuelDistance(0);
                    }
                  }
                }}
                unitType="km"
                showReadableHint
                placeholder="14.350"
                required
                className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Jarak Tempuh (km)
              </label>
              <FormattedNumberInput
                value={fuelDistance}
                onChange={(num) => {
                  setFuelDistance(num);
                  if (prevFuelOdo !== null && num >= 0) {
                    setFuelOdometer(prevFuelOdo + Math.round(num));
                  }
                }}
                unitType="km"
                allowEmpty
                placeholder="Otomatis / isi km"
                className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Total Biaya BBM (Rp)
              </label>
              <FormattedNumberInput
                value={fuelCost}
                onChange={(val) => {
                  setFuelCost(val);
                  if (!litersManuallyEdited) {
                    const price = Math.max(
                      1000,
                      Math.round(Number(pricePerLiter) || 12100)
                    );
                    const nextL = Math.round((val / price) * 100) / 100;
                    setFuelLitersText(
                      val > 0 ? String(nextL).replace(".", ",") : ""
                    );
                  }
                }}
                unitType="rp"
                showReadableHint
                placeholder="35.000"
                required
                className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Jumlah Liter (L)
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={fuelLitersText}
                onChange={(e) => {
                  const clean = e.target.value.replace(/[^0-9.,]/g, "");
                  setFuelLitersText(clean);
                  setLitersManuallyEdited(clean.trim().length > 0);
                }}
                placeholder="2,5"
                className="font-sans tabular-nums w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs font-semibold text-text-primary">
            <input
              type="checkbox"
              checked={isFullTank}
              onChange={(e) => setIsFullTank(e.target.checked)}
              className="accent-accent"
            />
            Full Tank (Isi Penuh)
          </label>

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

        {/* Rekap Biaya Kepemilikan (TCO) & Perbandingan Antar-Motor */}
        <div className="space-y-3 rounded-2xl border border-border-studio bg-bg-card p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Rekap Biaya Kepemilikan (TCO)
            </h2>
            <span className="num-mono text-xs font-bold text-text-primary">
              {formatRupiah(tco.totalTco)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-border-studio pt-2.5">
            <div>
              <div className="text-[10px] font-medium text-text-muted">
                Rata-Rata / Bln
              </div>
              <div className="num-mono mt-0.5 text-xs font-bold text-text-primary">
                {formatRupiah(tco.monthlyAverage)}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-medium text-text-muted">
                Biaya Ops Riil
              </div>
              <div className="num-mono mt-0.5 text-xs font-bold text-accent">
                {tco.realCostPerKm !== null
                  ? `${formatRupiah(tco.realCostPerKm)}/km`
                  : "—/km"}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-medium text-text-muted">
                Pajak STNK / Thn
              </div>
              <div className="num-mono mt-0.5 text-xs font-bold text-text-primary">
                {tco.annualTax > 0 ? formatRupiah(tco.annualTax) : "Rp 0"}
              </div>
            </div>
          </div>

          {/* 3-Segment Horizontal Proportion Bar */}
          {(() => {
            const sum = Math.max(1, tco.totalTco);
            const fuelPct = Math.round((tco.totalFuel / sum) * 100);
            const srvPct = Math.round((tco.totalService / sum) * 100);
            const taxPct = Math.max(0, 100 - fuelPct - srvPct);
            return (
              <div className="space-y-1.5">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-bg-secondary">
                  {tco.totalFuel > 0 && (
                    <div
                      className="h-full bg-[#0F766E]"
                      style={{ width: `${fuelPct}%` }}
                    />
                  )}
                  {tco.totalService > 0 && (
                    <div
                      className="h-full bg-[#D97706]"
                      style={{ width: `${srvPct}%` }}
                    />
                  )}
                  {tco.annualTax > 0 && (
                    <div
                      className="h-full bg-[#52525B]"
                      style={{ width: `${taxPct}%` }}
                    />
                  )}
                </div>
                <div className="num-mono flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
                    BBM {formatRupiah(tco.totalFuel)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#D97706]" />
                    Servis {formatRupiah(tco.totalService)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#52525B]" />
                    Pajak {formatRupiah(tco.annualTax)}
                  </span>
                </div>
              </div>
            );
          })()}

          {multiVehicleComparison.length >= 2 && (
            <div className="border-t border-border-studio pt-2.5">
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                Perbandingan Antar-Motor
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-border-studio text-[10px] text-text-muted">
                      <th className="py-1 pr-2 font-semibold">Motor</th>
                      <th className="py-1 px-2 font-semibold">km/L</th>
                      <th className="py-1 px-2 font-semibold">Rp/km</th>
                      <th className="py-1 pl-2 text-right font-semibold">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-studio">
                    {multiVehicleComparison.map((row) => (
                      <tr
                        key={row.id}
                        className={
                          row.id === vehicle.id
                            ? "font-semibold text-text-primary"
                            : "text-text-secondary"
                        }
                      >
                        <td className="max-w-[110px] truncate py-1.5 pr-2">
                          {row.name}
                        </td>
                        <td className="num-mono py-1.5 px-2">
                          {row.tco.averageKmPerLiter !== null
                            ? formatNumber(row.tco.averageKmPerLiter, 1)
                            : "—"}
                        </td>
                        <td className="num-mono py-1.5 px-2">
                          {row.tco.realCostPerKm !== null
                            ? formatRupiah(row.tco.realCostPerKm)
                            : "—"}
                        </td>
                        <td className="num-mono py-1.5 pl-2 text-right">
                          {formatRupiah(row.tco.totalTco)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Service & Fuel History Viewer */}
        <div className="overflow-hidden rounded-2xl border border-border-studio bg-bg-card">
          <div className="flex items-center justify-between border-b border-border-studio px-4 py-2.5">
            <span className="text-xs font-bold text-text-primary">
              Riwayat Catatan
            </span>
            <div className="flex items-center gap-1 rounded-full border border-border-studio bg-bg-main p-0.5">
              <button
                type="button"
                onClick={() => setHistoryTab("servis")}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  historyTab === "servis"
                    ? "bg-accent text-white"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                Servis ({vehicle.serviceLogs.length})
              </button>
              <button
                type="button"
                onClick={() => setHistoryTab("bbm")}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  historyTab === "bbm"
                    ? "bg-accent text-white"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                BBM ({vehicle.fuelLogs.length})
              </button>
            </div>
          </div>

          {historyTab === "servis" ? (
            <div className="max-h-56 divide-y divide-border-studio overflow-y-auto">
              {[...vehicle.serviceLogs]
                .sort(
                  (a, b) =>
                    b.date.localeCompare(a.date) || b.odometer - a.odometer
                )
                .map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start justify-between gap-2 px-4 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-text-primary">
                        {log.items.map((i) => i.componentName).join(", ") ||
                          "Servis Berkala"}
                      </div>
                      <div className="num-mono text-[11px] text-text-muted">
                        {formatDateID(log.date)} · {formatNumber(log.odometer)}{" "}
                        km · {log.workshop || "Bengkel"}
                      </div>
                      {log.notes && (
                        <div className="mt-0.5 text-[11px] text-text-secondary">
                          {log.notes}
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="num-mono font-bold text-text-primary">
                        {formatRupiah(log.totalCost)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteServiceLog(log.id)}
                        aria-label="Hapus catatan servis"
                        className="rounded p-1 text-text-muted hover:bg-[#E11D48]/10 hover:text-[#E11D48]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              {vehicle.serviceLogs.length === 0 && (
                <div className="px-4 py-5 text-center text-xs text-text-muted">
                  Belum ada catatan servis tersimpan.
                </div>
              )}
            </div>
          ) : (
            <div className="max-h-56 divide-y divide-border-studio overflow-y-auto">
              {[...vehicle.fuelLogs]
                .sort(
                  (a, b) =>
                    b.date.localeCompare(a.date) || b.odometer - a.odometer
                )
                .map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-text-primary">
                        {log.fuelType} · {formatNumber(log.liters, 2)} L
                        {log.isFullTank ? " (Full Tank)" : " (Parsial)"}
                      </div>
                      <div className="num-mono text-[11px] text-text-muted">
                        {formatDateID(log.date)} ·{" "}
                        {formatNumber(log.odometerKm ?? log.odometer)} km
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="num-mono font-bold text-text-primary">
                        {formatRupiah(log.totalCost)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteFuelLog(log.id)}
                        aria-label="Hapus catatan BBM"
                        className="rounded p-1 text-text-muted hover:bg-[#E11D48]/10 hover:text-[#E11D48]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              {vehicle.fuelLogs.length === 0 && (
                <div className="px-4 py-5 text-center text-xs text-text-muted">
                  Belum ada catatan pengisian BBM.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Export / Import JSON (with IndexedDB Photos) + Periodic Reminder */}
        <div className="space-y-2.5 rounded-2xl border border-border-studio bg-bg-card p-4">
          {backupReminderActive ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D97706]/35 bg-[#D97706]/10 px-3 py-2 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#B45309] dark:text-[#FBBF24]">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Belum dicadangkan · Simpan .JSON agar data &amp; foto aman
                </span>
              </div>
              <button
                type="button"
                disabled={isExporting || isImporting}
                onClick={handleExportClick}
                className="rounded-full bg-[#D97706] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#B45309] disabled:opacity-50"
              >
                Cadangkan Sekarang
              </button>
            </div>
          ) : lastBackupAt ? (
            <div className="num-mono text-[11px] text-text-muted">
              Terakhir dicadangkan: {formatDateID(lastBackupAt)}
            </div>
          ) : null}

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isDemoMode || isExporting || isImporting}
              onClick={handleExportClick}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border-studio bg-bg-main py-2 text-xs font-semibold text-text-primary hover:border-accent disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5 text-accent" />
              <span>{isExporting ? "Menyimpan..." : "Ekspor .JSON"}</span>
              <span className="rounded-full bg-[#0F766E]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                Termasuk Foto
              </span>
            </button>
            <button
              type="button"
              disabled={isDemoMode || isExporting || isImporting}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border-studio bg-bg-main py-2 text-xs font-semibold text-text-primary hover:border-accent disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5 text-accent" />
              <span>{isImporting ? "Memulihkan..." : "Impor .JSON"}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
          {isDemoMode && (
            <div className="text-center text-[11px] font-medium text-text-muted">
              Keluar dari Mode Demo dulu untuk ekspor atau impor cadangan .JSON.
            </div>
          )}
          {backupStatus && (
            <div
              className={`text-center text-[11px] font-semibold ${
                backupStatus.type === "ok"
                  ? "text-[#059669] dark:text-[#34D399]"
                  : "text-[#E11D48] dark:text-[#FB7185]"
              }`}
            >
              {backupStatus.text}
            </div>
          )}
        </div>
      </div>

      {/* Right Column (7): Unified Sticky Studio Preview + 1-Click Share/Download */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border-studio bg-bg-card p-5 lg:sticky lg:top-20 lg:col-span-7">
        <div className="flex flex-wrap gap-2">
          {SHARE_FORMATS.map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              onClick={() => setSelectedFormat(fmt.id)}
              className={`min-h-[40px] rounded-full border px-3 py-2 text-xs font-medium transition-colors ${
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
          className={`flex h-[360px] items-center justify-center overflow-hidden rounded-xl border border-border-studio p-3 sm:h-[400px] ${
            isTransparent
              ? "bg-zinc-800 bg-[radial-gradient(#52525b_1px,transparent_1px)] [background-size:12px_12px]"
              : "bg-bg-main"
          }`}
        >
          <canvas
            ref={canvasRef}
            className="h-auto max-h-full max-w-full object-contain"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={isSharing}
            onClick={async () => {
              setIsSharing(true);
              try {
                await shareShareCardPNG(
                  selectedFormat,
                  vehicle,
                  activeTrip,
                  evaluations,
                  bikePhotoDataUrl,
                  isDemoMode
                );
              } finally {
                setIsSharing(false);
              }
            }}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F766E] px-4 text-xs font-bold text-white transition-colors hover:bg-[#115E59] disabled:opacity-50"
          >
            <Share2 className="h-4 w-4" />
            <span>{isSharing ? "Menyiapkan..." : "Bagikan"}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              void downloadShareCardPNG(
                selectedFormat,
                vehicle,
                activeTrip,
                evaluations,
                bikePhotoDataUrl,
                isDemoMode
              )
            }
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border-studio bg-bg-main px-4 text-xs font-semibold text-text-primary transition-colors hover:border-accent hover:text-accent"
          >
            <Download className="h-4 w-4" />
            <span>Unduh PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
