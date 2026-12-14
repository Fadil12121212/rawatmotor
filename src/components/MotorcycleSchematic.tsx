"use client";

import { useMemo, useState } from "react";
import { Wrench } from "lucide-react";
import { ComponentCategory, ComponentEvaluation, ComponentStatus } from "@/types/rawatmotor";
import { StatusBadge, getStatusBarColor } from "@/components/StatusBadge";
import { formatNumber } from "@/lib/calculations";

interface MotorcycleSchematicProps {
  evaluations: ComponentEvaluation[];
  healthScore: number;
  onQuickService: (componentId: string) => void;
}

interface ZoneInfo {
  category: ComponentCategory;
  shortLabel: string;
  cx: number;
  cy: number;
}

const ZONES: ZoneInfo[] = [
  { category: "Kelistrikan", shortLabel: "Kelistrikan", cx: 318, cy: 62 },
  { category: "Pendingin & Mesin", shortLabel: "Radiator", cx: 295, cy: 132 },
  { category: "Mesin & Pelumas", shortLabel: "Mesin & Oli", cx: 215, cy: 146 },
  { category: "CVT & Penggerak", shortLabel: "CVT / Rantai", cx: 132, cy: 158 },
  { category: "Pengereman & Ban", shortLabel: "Rem & Ban", cx: 88, cy: 175 },
];

function getZoneColor(status: ComponentStatus): string {
  switch (status) {
    case "Aman":
      return "#059669";
    case "Segera Ganti":
      return "#D97706";
    case "Terlewat":
      return "#E11D48";
  }
}

function worstStatus(items: ComponentEvaluation[]): ComponentStatus {
  if (items.some((i) => i.status === "Terlewat")) return "Terlewat";
  if (items.some((i) => i.status === "Segera Ganti")) return "Segera Ganti";
  return "Aman";
}

export function MotorcycleSchematic({
  evaluations,
  healthScore,
  onQuickService,
}: MotorcycleSchematicProps) {
  const availableZones = useMemo(() => {
    return ZONES.filter((z) =>
      evaluations.some((e) => e.component.category === z.category)
    );
  }, [evaluations]);

  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory>(
    () => {
      const worst = [...evaluations].sort((a, b) => b.maxRatio - a.maxRatio)[0];
      return worst?.component.category ?? "Mesin & Pelumas";
    }
  );

  const zoneMap = useMemo(() => {
    const map = new Map<
      ComponentCategory,
      { items: ComponentEvaluation[]; status: ComponentStatus; minPct: number }
    >();
    for (const z of availableZones) {
      const items = evaluations.filter(
        (e) => e.component.category === z.category
      );
      const status = worstStatus(items);
      const minPct =
        items.length > 0 ? Math.min(...items.map((i) => i.remainingPct)) : 100;
      map.set(z.category, { items, status, minPct });
    }
    return map;
  }, [availableZones, evaluations]);

  const activeItems = (zoneMap.get(selectedCategory)?.items ?? []).sort(
    (a, b) => b.maxRatio - a.maxRatio
  );

  const verdict =
    healthScore >= 75
      ? { label: "Siap Jalan", color: "text-[#059669] dark:text-[#34D399]" }
      : healthScore >= 45
      ? { label: "Periksa Segera", color: "text-[#D97706] dark:text-[#FBBF24]" }
      : { label: "Perlu Servis", color: "text-[#E11D48] dark:text-[#FB7185]" };

  return (
    <section className="rounded-xl border border-border-studio bg-bg-card p-5">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Inspektor Anatomi & Widget Kesehatan
          </h2>
          <p className="text-xs text-text-muted">
            Klik titik zona pada skema motor untuk memeriksa sisa umur
            komponen per bagian.
          </p>
        </div>

        {/* Compact Glanceable Widget ("Tahu Tanpa Membaca") */}
        <div className="flex items-center gap-3 rounded-xl border border-border-studio bg-bg-main px-3.5 py-2">
          <div className="border-r border-border-studio pr-3">
            <div className="text-[10px] font-medium uppercase tracking-wider text-text-muted">
              Verdict
            </div>
            <div className={`text-xs font-bold ${verdict.color}`}>
              {verdict.label}
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            {availableZones.slice(0, 4).map((z) => {
              const info = zoneMap.get(z.category);
              if (!info) return null;
              return (
                <button
                  key={z.category}
                  type="button"
                  onClick={() => setSelectedCategory(z.category)}
                  title={`${z.shortLabel}: ${info.minPct}%`}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: getZoneColor(info.status) }}
                  />
                  <span className="text-[10px] font-medium text-text-secondary">
                    {z.shortLabel.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Interactive SVG Motorcycle Schematic */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-border-studio bg-bg-main p-4 lg:col-span-6">
          <svg
            viewBox="0 0 420 230"
            className="h-52 w-full max-w-md select-none"
            role="img"
            aria-label="Skema interaktif komponen sepeda motor"
          >
            {/* Ground line */}
            <line
              x1="28"
              y1="205"
              x2="392"
              y2="205"
              stroke="currentColor"
              className="text-border-studio"
              strokeWidth="1.5"
            />

            {/* Rear Wheel */}
            <circle
              cx="92"
              cy="160"
              r="42"
              fill="none"
              stroke="currentColor"
              className="text-text-muted"
              strokeWidth="8"
            />
            <circle
              cx="92"
              cy="160"
              r="18"
              fill="none"
              stroke="currentColor"
              className="text-border-studio"
              strokeWidth="2"
            />

            {/* Front Wheel */}
            <circle
              cx="326"
              cy="160"
              r="42"
              fill="none"
              stroke="currentColor"
              className="text-text-muted"
              strokeWidth="8"
            />
            <circle
              cx="326"
              cy="160"
              r="18"
              fill="none"
              stroke="currentColor"
              className="text-border-studio"
              strokeWidth="2"
            />

            {/* Chassis / Frame / Bodywork Silhouette */}
            <path
              d="M 86 112 L 152 106 L 192 142 L 266 138 L 298 92 L 326 160 M 152 106 L 116 86 L 76 92 M 266 138 L 284 72 L 266 56 M 284 72 L 314 66"
              fill="none"
              stroke="currentColor"
              className="text-text-secondary"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Engine & CVT Housing */}
            <rect
              x="166"
              y="124"
              width="72"
              height="40"
              rx="10"
              fill="none"
              stroke="currentColor"
              className="text-text-muted"
              strokeWidth="2.5"
            />
            <path
              d="M 92 160 L 166 156"
              fill="none"
              stroke="currentColor"
              className="text-text-muted"
              strokeWidth="3"
              strokeDasharray="5 4"
            />

            {/* Interactive Hotspots */}
            {availableZones.map((zone) => {
              const info = zoneMap.get(zone.category);
              if (!info) return null;
              const color = getZoneColor(info.status);
              const active = selectedCategory === zone.category;

              return (
                <g
                  key={zone.category}
                  onClick={() => setSelectedCategory(zone.category)}
                  className="cursor-pointer"
                >
                  {active && (
                    <circle
                      cx={zone.cx}
                      cy={zone.cy}
                      r="17"
                      fill={color}
                      fillOpacity="0.18"
                      stroke={color}
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    cx={zone.cx}
                    cy={zone.cy}
                    r="9"
                    fill={color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <rect
                    x={zone.cx - 34}
                    y={zone.cy + 14}
                    width="68"
                    height="18"
                    rx="4"
                    fill={active ? "#0F766E" : "var(--bg-card)"}
                    stroke={active ? "#0F766E" : "var(--border-color)"}
                    strokeWidth="1"
                  />
                  <text
                    x={zone.cx}
                    y={zone.cy + 26}
                    textAnchor="middle"
                    className={`text-[9px] font-semibold ${
                      active ? "fill-white" : "fill-text-primary"
                    }`}
                  >
                    {zone.shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Zone Pills */}
          <div className="mt-2 flex flex-wrap justify-center gap-1.5">
            {availableZones.map((z) => {
              const active = selectedCategory === z.category;
              const info = zoneMap.get(z.category);
              return (
                <button
                  key={z.category}
                  type="button"
                  onClick={() => setSelectedCategory(z.category)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? "border-accent bg-accent text-white"
                      : "border-border-studio bg-bg-card text-text-secondary hover:bg-bg-secondary"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: active
                        ? "#FFFFFF"
                        : getZoneColor(info?.status ?? "Aman"),
                    }}
                  />
                  {z.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Zone Component Breakdown */}
        <div className="flex flex-col justify-between rounded-xl border border-border-studio bg-bg-main p-4 lg:col-span-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text-primary">
                Zona: {selectedCategory}
              </h3>
              <span className="text-xs text-text-muted">
                {activeItems.length} komponen
              </span>
            </div>

            <div className="space-y-2.5">
              {activeItems.map((ev) => (
                <div
                  key={ev.component.id}
                  className="rounded-lg border border-border-studio bg-bg-card p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-text-primary">
                      {ev.component.name}
                    </span>
                    <StatusBadge status={ev.status} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-text-secondary">
                    <span>{ev.triggerLabel}</span>
                    <span className="num-mono font-semibold text-text-primary">
                      {ev.remainingPct}% ·{" "}
                      {formatNumber(ev.component.lastServiceKm)} km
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
                      className="inline-flex items-center gap-1 rounded border border-border-studio bg-bg-main px-2 py-1 text-[11px] font-semibold text-accent hover:border-accent hover:bg-accent/10"
                    >
                      <Wrench className="h-3 w-3" />
                      Ganti
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
