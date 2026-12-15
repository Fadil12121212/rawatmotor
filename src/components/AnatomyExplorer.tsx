"use client";

import { useMemo, useState } from "react";
import { Wrench } from "lucide-react";
import { formatNumber } from "@/lib/calculations";
import { ComponentEvaluation, ComponentStatus } from "@/types/rawatmotor";
import { StatusBadge, getStatusBarColor } from "@/components/StatusBadge";

type AreaId = "semua" | "mesin" | "radiator" | "aki" | "rem" | "cvt";

interface AreaDef {
  id: AreaId;
  label: string;
  posClass: string;
  matches: (name: string, category: string) => boolean;
}

const AREAS: AreaDef[] = [
  {
    id: "semua",
    label: "Semua",
    posClass: "",
    matches: () => true,
  },
  {
    id: "mesin",
    label: "Mesin",
    posClass: "top-[56%] left-[44%]",
    matches: (name, cat) =>
      cat === "Mesin & Pelumas" && !name.toLowerCase().includes("filter udara"),
  },
  {
    id: "radiator",
    label: "Radiator",
    posClass: "top-[50%] left-[56%]",
    matches: (name, cat) =>
      cat === "Pendingin & Mesin" || name.toLowerCase().includes("filter udara"),
  },
  {
    id: "aki",
    label: "Aki & Kelistrikan",
    posClass: "top-[38%] left-[64%]",
    matches: (_name, cat) => cat === "Kelistrikan",
  },
  {
    id: "rem",
    label: "Rem & Ban",
    posClass: "top-[68%] left-[72%]",
    matches: (_name, cat) => cat === "Pengereman & Ban",
  },
  {
    id: "cvt",
    label: "CVT / Rantai",
    posClass: "top-[66%] left-[32%]",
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
  onQuickService: (componentId: string) => void;
}

export function AnatomyExplorer({
  evaluations,
  onQuickService,
}: AnatomyExplorerProps) {
  const [selectedArea, setSelectedArea] = useState<AreaId>("semua");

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

  const activeItems = areaStats.get(selectedArea)?.items ?? [];
  const activeMeta =
    AREAS.find((a) => a.id === selectedArea) ?? AREAS[0];

  return (
    <div className="space-y-5">
      {/* 6 Area Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {AREAS.map((area) => {
          const active = selectedArea === area.id;
          const stat = areaStats.get(area.id);
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => setSelectedArea(area.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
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

      {/* 2-Column Split Layout: Left X-Ray Stage (7) + Right Component List (5) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Technical Grid Stage with X-Ray Image + Percentage Pins */}
        <div
          className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-2xl border border-border-studio bg-[#ECEAE3] p-6 dark:bg-[#262522] lg:col-span-7"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(24,24,27,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.06) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <div className="relative mx-auto flex w-full max-w-lg items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/motor-xray.png"
              alt="Anatomi X-Ray Motor"
              className="max-h-[340px] w-full object-contain mix-blend-multiply dark:mix-blend-normal dark:rounded-xl"
            />

            {AREAS.filter((a) => a.id !== "semua").map((area) => {
              const stat = areaStats.get(area.id);
              if (!stat || stat.items.length === 0) return null;
              const color = statusColor(stat.status);
              const isSelected = selectedArea === area.id;
              const dimmed = selectedArea !== "semua" && !isSelected;

              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => setSelectedArea(area.id)}
                  title={area.label}
                  aria-label={`Pilih area ${area.label}`}
                  className={`absolute ${area.posClass} -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-sm transition-all ${
                    isSelected ? "scale-125" : "hover:scale-110"
                  } ${dimmed ? "opacity-40" : "opacity-100"}`}
                  style={{ backgroundColor: color }}
                >
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-45"
                    style={{ backgroundColor: color }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Zone Component Cards */}
        <div className="flex flex-col rounded-2xl border border-border-studio bg-bg-card p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between border-b border-border-studio pb-3">
            <h2 className="text-sm font-bold text-text-primary">
              {activeMeta.label}
            </h2>
            <span className="num-mono text-xs font-semibold text-text-muted">
              {activeItems.length} komponen
            </span>
          </div>

          <div className="max-h-[360px] flex-1 space-y-2.5 overflow-y-auto pr-1">
            {activeItems.length === 0 ? (
              <p className="py-8 text-center text-xs text-text-muted">
                Tidak ada komponen pada zona ini.
              </p>
            ) : (
              activeItems.map((ev) => (
                <div
                  key={ev.component.id}
                  className="rounded-xl border border-border-studio bg-bg-main p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-text-primary">
                      {ev.component.name}
                    </span>
                    <StatusBadge status={ev.status} />
                  </div>

                  <div className="num-mono mt-2 flex items-center justify-between text-[11px] text-text-secondary">
                    <span>
                      {ev.kmRemaining <= 0
                        ? `Terlewat ${formatNumber(
                            Math.abs(ev.kmRemaining)
                          )} km`
                        : `${formatNumber(ev.kmRemaining)} km sisa`}
                    </span>
                    <span className="font-bold text-text-primary">
                      {ev.remainingPct}%
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2.5">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-bg-secondary">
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
                      className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-accent-hover"
                    >
                      <Wrench className="h-3 w-3" />
                      Catat Ganti
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
