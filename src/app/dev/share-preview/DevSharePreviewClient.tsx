"use client";

import { useEffect, useRef } from "react";
import { evaluateComponent } from "@/lib/calculations";
import {
  ShareCardFormat,
  renderShareCardCanvas,
  resolveCanvasFonts,
} from "@/lib/shareCardCanvas";
import type { TripLog, Vehicle } from "@/types/rawatmotor";

const EXTREME_VEHICLE: Vehicle = {
  id: "dev-extreme-motor",
  name: "Honda Vario 160 ABS Touring Harian Nusantara",
  plateNumber: "B 1234 ABC",
  vehicleClass: "matic-liquid",
  modelId: "honda-vario-160",
  paintColor: "teal",
  year: 2024,
  currentOdometer: 18450,
  dailyKmFallback: 40,
  specs: {
    engineOilVolume: "0,8 L",
    oilSpec: "10W-30 JASO MB",
    gearOilVolume: "120 ml",
    coolantVolume: "500 ml",
    frontTire: "100/80 - 14",
    rearTire: "120/70 - 14",
    tirePressure: "29 / 33 psi",
    sparkPlug: "NGK LMAR8L-9",
    recommendedRon: "RON 92",
  },
  components: [
    {
      id: "c-tb",
      name: "Throttle Body & Injektor",
      category: "Mesin & Pelumas",
      intervalKm: 12000,
      intervalMonths: 12,
      lastServiceKm: 7000,
      lastServiceDate: "2026-01-10",
      hasServiceHistory: true,
      estimatedCost: 110000,
    },
    {
      id: "c-custom",
      name: "Lampu Tembak LED Proyektor Kustom",
      category: "Kelistrikan",
      intervalKm: 15000,
      intervalMonths: 18,
      lastServiceKm: 10000,
      lastServiceDate: "2026-05-01",
      hasServiceHistory: true,
      estimatedCost: 250000,
      isCustom: true,
    },
    {
      id: "c-oli",
      name: "Oli Mesin",
      category: "Mesin & Pelumas",
      intervalKm: 2500,
      intervalMonths: 2,
      lastServiceKm: 16500,
      lastServiceDate: "2026-11-15",
      hasServiceHistory: true,
      estimatedCost: 65000,
    },
    {
      id: "c-unrec",
      name: "V-Belt & Roller CVT Set",
      category: "CVT & Penggerak",
      intervalKm: 24000,
      intervalMonths: 24,
      lastServiceKm: 0,
      lastServiceDate: "",
      hasServiceHistory: false,
      estimatedCost: 185000,
    },
  ],
  serviceLogs: Array.from({ length: 10 }, (_, idx) => ({
    id: `srv-${idx + 1}`,
    date: `2026-${String(Math.min(12, idx + 1)).padStart(2, "0")}-10`,
    odometer: 8000 + idx * 1000,
    workshop: "Bengkel Terpadu Jaya Nusantara",
    items:
      idx === 9
        ? [
            { componentId: "c-oli", componentName: "Oli Mesin", cost: 65000 },
            {
              componentId: "c-tb",
              componentName: "Throttle Body & Injektor",
              cost: 110000,
            },
            {
              componentId: "c-custom",
              componentName: "Lampu Tembak LED Proyektor Kustom",
              cost: 250000,
            },
            {
              componentId: "c-unrec",
              componentName: "V-Belt & Roller CVT Set",
              cost: 185000,
            },
          ]
        : [{ componentId: "c-oli", componentName: "Oli Mesin", cost: 65000 }],
    totalCost: idx === 9 ? 610000 : 65000,
    notes: "Uji data ekstrem",
    workshopSessionCode: idx === 9 ? "RM-8450" : undefined,
    mechanicVerified: idx === 9,
  })),
  fuelLogs: [],
  odometerHistory: [],
  createdAt: "2026-01-01",
};

const EXTREME_TRIP: TripLog = {
  id: "trip-dev-extreme",
  date: "2026-12-16",
  title: "Sunmori Lembang — Ciater — Tangkuban Perahu",
  routeName: "Sunmori Lembang — Ciater — Tangkuban Perahu",
  distanceKm: 84.6,
  durationMinutes: 145,
  avgSpeedKmh: 35,
  startOdometer: 18365,
  endOdometer: 18450,
};

const ALL_FORMATS: ShareCardFormat[] = [
  "card-only",
  "with-backdrop",
  "transparent-sticker",
  "route-decal",
  "wear-receipt",
  "transparent-wear-receipt",
  "sertifikat-rawat",
];

function FormatPreviewCanvas({
  format,
  isDemo = false,
}: {
  format: ShareCardFormat;
  isDemo?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const evals = EXTREME_VEHICLE.components.map((c) =>
      evaluateComponent(
        c,
        EXTREME_VEHICLE.currentOdometer,
        EXTREME_VEHICLE.dailyKmFallback,
        "2026-12-16",
        EXTREME_VEHICLE
      )
    );
    void renderShareCardCanvas(
      ref.current,
      format,
      EXTREME_VEHICLE,
      EXTREME_TRIP,
      evals,
      null,
      isDemo
    );
  }, [format, isDemo]);

  return (
    <div className="rounded-xl border border-border-studio bg-bg-card p-3">
      <div className="mb-2 text-xs font-bold text-text-primary">
        {format}
        {isDemo ? " (Varian Demo)" : ""}
      </div>
      <div
        className={`flex justify-center overflow-hidden rounded-lg p-2 ${
          format === "transparent-sticker" ||
          format === "route-decal" ||
          format === "transparent-wear-receipt"
            ? "bg-zinc-800"
            : "bg-bg-secondary"
        }`}
      >
        <canvas ref={ref} className="h-auto max-h-[520px] max-w-full" />
      </div>
    </div>
  );
}

export function DevSharePreviewClient() {
  const fonts = typeof window !== "undefined" ? resolveCanvasFonts() : null;

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="text-xl font-bold text-text-primary">
          Dev Share Preview (Data Ekstrem — 7 Format)
        </h1>
        {fonts && (
          <p className="num-mono mt-1 text-xs text-text-muted">
            Canvas fonts: sans={fonts.sans} | mono={fonts.mono}
          </p>
        )}
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {ALL_FORMATS.map((fmt) => (
          <FormatPreviewCanvas key={fmt} format={fmt} />
        ))}
        <FormatPreviewCanvas format="sertifikat-rawat" isDemo />
        <FormatPreviewCanvas format="transparent-sticker" isDemo />
      </div>
    </main>
  );
}
