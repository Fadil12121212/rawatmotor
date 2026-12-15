"use client";

import { useMemo, useState } from "react";
import { Wrench, X } from "lucide-react";
import { formatNumber } from "@/lib/calculations";
import {
  ComponentEvaluation,
  ComponentStatus,
  PaintColorId,
} from "@/types/rawatmotor";
import { StatusBadge, getStatusBarColor } from "@/components/StatusBadge";
import { AnatomyHotspot, ScooterIllustration } from "@/components/ScooterIllustration";

type AreaId = "semua" | "mesin" | "radiator" | "aki" | "rem" | "cvt";

interface AreaDef {
  id: AreaId;
  label: string;
  cx: number;
  cy: number;
  matches: (name: string, category: string) => boolean;
}

const AREAS: AreaDef[] = [
  {
    id: "semua",
    label: "Semua",
    cx: 225,
    cy: 120,
    matches: () => true,
  },
  {
    id: "mesin",
    label: "Mesin",
    cx: 240,
    cy: 212,
    matches: (name, cat) =>
      cat === "Mesin & Pelumas" && !name.toLowerCase().includes("filter udara"),
  },
  {
    id: "radiator",
    label: "Radiator",
    cx: 286,
    cy: 192,
    matches: (name, cat) =>
      cat === "Pendingin & Mesin" || name.toLowerCase().includes("filter udara"),
  },
  {
    id: "aki",
    label: "Aki & Kelistrikan",
    cx: 336,
    cy: 152,
    matches: (_name, cat) => cat === "Kelistrikan",
  },
  {
    id: "rem",
    label: "Rem & Ban",
    cx: 356,
    cy: 256,
    matches: (_name, cat) => cat === "Pengereman & Ban",
  },
  {
    id: "cvt",
    label: "CVT / Rantai",
    cx: 174,
    cy: 248,
    matches: (_name, cat) => cat === "CVT & Penggerak",
  },
];

function statusColor(status: ComponentStatus): string {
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

interface AnatomyExplorerProps {
  evaluations: ComponentEvaluation[];
  paintColor?: PaintColorId;
  onQuickService: (componentId: string) => void;
}

export function AnatomyExplorer({
  evaluations,
  paintColor,
  onQuickService,
}: AnatomyExplorerProps) {
  const [selectedArea, setSelectedArea] = useState<AreaId>("semua");
  const [floatingArea, setFloatingArea] = useState<AreaId | null>(null);

  const areaStats = useMemo(() => {
    const map = new Map<
      AreaId,
      { items: ComponentEvaluation[]; status: ComponentStatus }
    >();
    for (const area of AREAS) {
      const items = evaluations
        .filter((ev) => area.matches(ev.component.name, ev.component.category))
        .sort((a, b) => b.maxRatio - a.maxRatio);
      map.set(area.id, { items, status: worstStatus(items) });
    }
    return map;
  }, [evaluations]);

  const hotspots: AnatomyHotspot[] = useMemo(() => {
    return AREAS.filter((a) => a.id !== "semua")
      .filter((a) => (areaStats.get(a.id)?.items.length ?? 0) > 0)
      .map((a) => {
        const stat = areaStats.get(a.id);
        const isActive =
          floatingArea === a.id ||
          (selectedArea !== "semua" && selectedArea === a.id);
        return {
          id: a.id,
          label: a.label,
          cx: a.cx,
          cy: a.cy,
          color: statusColor(stat?.status ?? "Aman"),
          active: isActive || selectedArea === "semua",
          dimmed: selectedArea !== "semua" && selectedArea !== a.id,
        };
      });
  }, [areaStats, floatingArea, selectedArea]);

  const activeFloatingId =
    floatingArea ?? (selectedArea !== "semua" ? selectedArea : null);
  const activeFloatingMeta = activeFloatingId
    ? AREAS.find((a) => a.id === activeFloatingId)
    : null;
  const activeFloatingItems = activeFloatingId
    ? areaStats.get(activeFloatingId)?.items ?? []
    : [];

  return (
    <div className="space-y-5">
      {/* 6 Area Filter Pills */}
      <div className="flex flex-wrap justify-center gap-2">
        {AREAS.map((area) => {
          const active = selectedArea === area.id;
          const stat = areaStats.get(area.id);
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => {
                setSelectedArea(area.id);
                setFloatingArea(area.id === "semua" ? null : area.id);
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-accent bg-accent text-white"
                  : "border-border-studio bg-bg-card text-text-secondary hover:text-text-primary"
              }`}
            >
              {area.id !== "semua" && (
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: active
                      ? "#FFFFFF"
                      : statusColor(stat?.status ?? "Aman"),
                  }}
                />
              )}
              <span>{area.label}</span>
            </button>
          );
        })}
      </div>

      {/* Centered Large X-Ray Motorcycle Inspector */}
      <div className="relative overflow-hidden rounded-2xl border border-border-studio bg-bg-card p-6 sm:p-10">
        <ScooterIllustration
          paintColor={paintColor}
          xray={selectedArea !== "semua"}
          showHelmet={false}
          hotspots={hotspots}
          onSelectHotspot={(id) => {
            const areaId = id as AreaId;
            setSelectedArea(areaId);
            setFloatingArea(areaId);
          }}
          className="mx-auto h-72 w-full max-w-2xl sm:h-80"
        />

        {/* Floating Component Card */}
        {activeFloatingMeta && activeFloatingItems.length > 0 && (
          <div className="mt-5 w-full rounded-xl border border-border-studio bg-bg-main p-4 shadow-md md:absolute md:bottom-5 md:right-5 md:mt-0 md:w-80">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">
                {activeFloatingMeta.label}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFloatingArea(null);
                  setSelectedArea("semua");
                }}
                className="rounded p-1 text-text-muted hover:bg-bg-secondary"
                aria-label="Tutup kartu area"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
              {activeFloatingItems.map((ev) => (
                <div
                  key={ev.component.id}
                  className="rounded-lg border border-border-studio bg-bg-card p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-text-primary">
                      {ev.component.name}
                    </span>
                    <StatusBadge status={ev.status} />
                  </div>
                  <div className="num-mono mt-1.5 flex items-center justify-between text-[11px] text-text-secondary">
                    <span>
                      {ev.kmRemaining <= 0
                        ? `Terlewat ${formatNumber(
                            Math.abs(ev.kmRemaining)
                          )} km`
                        : `${formatNumber(ev.kmRemaining)} km`}{" "}
                      · {ev.daysRemaining} hr
                    </span>
                    <span className="font-bold text-text-primary">
                      {ev.remainingPct}%
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg-secondary">
                      <div
                        className={`h-full rounded-full ${getStatusBarColor(
                          ev.status
                        )}`}
                        style={{ width: `${Math.max(5, ev.remainingPct)}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickService(ev.component.id)}
                      className="inline-flex items-center gap-1 rounded bg-accent px-2 py-1 text-[10px] font-semibold text-white hover:bg-accent-hover"
                    >
                      <Wrench className="h-3 w-3" />
                      Catat Ganti
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
