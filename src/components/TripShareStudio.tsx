"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Plus, Route, Trash2 } from "lucide-react";
import {
  createUniqueId,
  formatDateID,
  getTodayISO,
} from "@/lib/calculations";
import {
  ShareCardFormat,
  downloadShareCardPNG,
  renderShareCardCanvas,
} from "@/lib/shareCardCanvas";
import { ComponentEvaluation, TripLog, Vehicle } from "@/types/rawatmotor";

const SHARE_FORMATS: {
  id: ShareCardFormat;
  label: string;
  desc: string;
}[] = [
  {
    id: "card-only",
    label: "Hanya Kartu",
    desc: "Kartu bersih 1:1 siap bagikan",
  },
  {
    id: "with-backdrop",
    label: "Dengan Latar 9:16",
    desc: "Latar penuh siap Instagram Story",
  },
  {
    id: "transparent-sticker",
    label: "Stiker Transparan",
    desc: "Tempel di atas foto motormu",
  },
  {
    id: "route-decal",
    label: "Decal Rute",
    desc: "Tipografi besar transparan",
  },
  {
    id: "wear-receipt",
    label: "Struk Keausan Kertas",
    desc: "Struk kasir bergerigi & rincian %",
  },
  {
    id: "transparent-wear-receipt",
    label: "Struk Transparan",
    desc: "Struk keausan tanpa latar",
  },
];

interface SharePreviewCardProps {
  format: ShareCardFormat;
  label: string;
  desc: string;
  vehicle: Vehicle;
  trip: TripLog;
  evaluations: ComponentEvaluation[];
}

function SharePreviewCard({
  format,
  label,
  desc,
  vehicle,
  trip,
  evaluations,
}: SharePreviewCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      renderShareCardCanvas(
        canvasRef.current,
        format,
        vehicle,
        trip,
        evaluations
      );
    }
  }, [format, vehicle, trip, evaluations]);

  const isTransparent =
    format === "transparent-sticker" ||
    format === "route-decal" ||
    format === "transparent-wear-receipt";

  return (
    <div className="flex w-64 shrink-0 flex-col justify-between rounded-xl border border-border-studio bg-bg-main p-3">
      <div>
        <div
          className={`flex h-56 items-center justify-center overflow-hidden rounded-lg border border-border-studio ${
            isTransparent
              ? "bg-zinc-800 bg-[radial-gradient(#52525b_1px,transparent_1px)] [background-size:12px_12px]"
              : "bg-bg-secondary"
          }`}
        >
          <canvas
            ref={canvasRef}
            className="max-h-full max-w-full object-contain"
          />
        </div>
        <div className="mt-2.5">
          <div className="text-xs font-bold text-text-primary">{label}</div>
          <div className="text-[11px] text-text-muted">{desc}</div>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          downloadShareCardPNG(format, vehicle, trip, evaluations)
        }
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
      >
        <Download className="h-3.5 w-3.5" />
        Unduh PNG
      </button>
    </div>
  );
}

interface TripShareStudioProps {
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  onAddTrip: (trip: TripLog) => void;
  onDeleteTrip: (tripId: string) => void;
}

export function TripShareStudio({
  vehicle,
  evaluations,
  onAddTrip,
  onDeleteTrip,
}: TripShareStudioProps) {
  const [tripTitle, setTripTitle] = useState("");
  const [tripDistance, setTripDistance] = useState("");
  const [tripDuration, setTripDuration] = useState("");

  const trips = [...(vehicle.tripLogs ?? [])].sort(
    (a, b) => b.date.localeCompare(a.date) || b.endOdometer - a.endOdometer
  );

  const [selectedTripId, setSelectedTripId] = useState<string>(
    trips[0]?.id ?? ""
  );

  const activeTrip: TripLog =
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
    };

    onAddTrip(newTrip);
    setSelectedTripId(newTrip.id);
    setTripTitle("");
    setTripDistance("");
    setTripDuration("");
  };

  return (
    <section
      id="trip-studio"
      className="rounded-2xl border border-border-studio bg-bg-card p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-accent">
            <Route className="h-3.5 w-3.5" />
            <span>CATAT PERJALANAN & STUDIO BAGIKAN</span>
          </div>
          <h2 className="editorial-heading mt-1 text-2xl font-extrabold text-text-primary sm:text-3xl">
            Setiap perjalanan, terhitung dan siap dibagikan.
          </h2>
        </div>
        <p className="max-w-md text-xs text-text-secondary">
          Catat jarak &amp; durasi perjalanan untuk menambah odometer otomatis
          dan unduh 6 format kartu maupun struk keausan `.PNG`.
        </p>
      </div>

      {/* Trip Logger Form */}
      <form
        onSubmit={handleTripSubmit}
        className="grid grid-cols-1 gap-2.5 rounded-xl border border-border-studio bg-bg-main p-4 sm:grid-cols-12"
      >
        <input
          type="text"
          value={tripTitle}
          onChange={(e) => setTripTitle(e.target.value)}
          placeholder="Judul rute (misal: Sunmori Lembang / Komuter Kantor)"
          className="rounded-lg border border-border-studio bg-bg-card px-3 py-2 text-xs text-text-primary outline-none focus:border-accent sm:col-span-5"
        />
        <input
          type="number"
          value={tripDistance}
          onChange={(e) => setTripDistance(e.target.value)}
          min={1}
          placeholder="Jarak (km)"
          className="num-mono rounded-lg border border-border-studio bg-bg-card px-3 py-2 text-xs text-text-primary outline-none focus:border-accent sm:col-span-3"
          required
        />
        <input
          type="number"
          value={tripDuration}
          onChange={(e) => setTripDuration(e.target.value)}
          min={1}
          placeholder="Durasi (menit)"
          className="num-mono rounded-lg border border-border-studio bg-bg-card px-3 py-2 text-xs text-text-primary outline-none focus:border-accent sm:col-span-2"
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

      {/* Recent Trips Selector */}
      {trips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-text-secondary">
            Pilih Trip untuk Pratinjau:
          </span>
          {trips.slice(0, 5).map((t) => {
            const active = activeTrip.id === t.id;
            return (
              <div
                key={t.id}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs ${
                  active
                    ? "border-accent bg-accent/10 font-semibold text-accent"
                    : "border-border-studio bg-bg-main text-text-secondary"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedTripId(t.id)}
                  className="text-left"
                >
                  {t.title} ·{" "}
                  <span className="num-mono">{t.distanceKm} km</span> (
                  {formatDateID(t.date)})
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTrip(t.id)}
                  className="text-text-muted hover:text-[#E11D48]"
                  aria-label={`Hapus trip ${t.title}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* 6-Format Share Carousel */}
      <div className="mt-5 flex gap-4 overflow-x-auto pb-2">
        {SHARE_FORMATS.map((fmt) => (
          <SharePreviewCard
            key={fmt.id}
            format={fmt.id}
            label={fmt.label}
            desc={fmt.desc}
            vehicle={vehicle}
            trip={activeTrip}
            evaluations={evaluations}
          />
        ))}
      </div>
    </section>
  );
}
