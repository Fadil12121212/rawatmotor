"use client";

import { useMemo, useRef, useState } from "react";
import { BookOpen, Lock, Move, Wrench } from "lucide-react";
import {
  formatDateID,
  formatNumber,
  formatRupiah,
} from "@/lib/calculations";
import { getComponentKnowledge } from "@/lib/componentKnowledge";
import { getOilRecommendationForVehicle } from "@/lib/oilRecommendations";
import {
  ComponentEvaluation,
  ComponentStatus,
  PinPosition,
  Vehicle,
} from "@/types/rawatmotor";
import { StatusBadge, getStatusBarColor } from "@/components/StatusBadge";
import { BikeStage } from "@/components/BikeStage";

type AreaId = "semua" | "mesin" | "radiator" | "aki" | "rem" | "cvt";

interface AreaDef {
  id: AreaId;
  label: string;
  defaultPos: PinPosition;
  matches: (name: string, category: string) => boolean;
}

const AREAS: AreaDef[] = [
  {
    id: "semua",
    label: "Semua",
    defaultPos: { x: 50, y: 50 },
    matches: () => true,
  },
  {
    id: "mesin",
    label: "Mesin",
    defaultPos: { x: 46, y: 58 },
    matches: (name, cat) =>
      cat === "Mesin & Pelumas" &&
      !name.toLowerCase().includes("filter udara") &&
      !name.toLowerCase().includes("filter bensin"),
  },
  {
    id: "radiator",
    label: "Radiator",
    defaultPos: { x: 56, y: 52 },
    matches: (name, cat) =>
      cat === "Pendingin & Mesin" ||
      name.toLowerCase().includes("filter udara") ||
      name.toLowerCase().includes("filter bensin"),
  },
  {
    id: "aki",
    label: "Aki & Kelistrikan",
    defaultPos: { x: 64, y: 36 },
    matches: (_name, cat) => cat === "Kelistrikan",
  },
  {
    id: "rem",
    label: "Rem & Kaki-Kaki",
    defaultPos: { x: 70, y: 72 },
    matches: (_name, cat) => cat === "Pengereman & Ban",
  },
  {
    id: "cvt",
    label: "CVT / Rantai",
    defaultPos: { x: 30, y: 68 },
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
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  photoDataUrl: string | null;
  onOpenPhotoModal: () => void;
  onSavePinPosition: (areaId: string, pos: PinPosition) => void;
  onQuickService: (componentId: string) => void;
}

export function AnatomyExplorer({
  vehicle,
  evaluations,
  photoDataUrl,
  onOpenPhotoModal,
  onSavePinPosition,
  onQuickService,
}: AnatomyExplorerProps) {
  const [selectedArea, setSelectedArea] = useState<AreaId>("semua");
  const [focusedComponentId, setFocusedComponentId] = useState<string | null>(
    null
  );
  const [editPinsMode, setEditPinsMode] = useState(false);
  const [draggingArea, setDraggingArea] = useState<AreaId | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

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
  const activeMeta = AREAS.find((a) => a.id === selectedArea) ?? AREAS[0];
  const focusedEval =
    activeItems.find((e) => e.component.id === focusedComponentId) ??
    activeItems[0] ??
    null;

  const knowledge = focusedEval
    ? getComponentKnowledge(focusedEval.component.name)
    : null;

  const oilRec = useMemo(
    () => getOilRecommendationForVehicle(vehicle),
    [vehicle]
  );

  const isOilComponentFocused = focusedEval
    ? focusedEval.component.name.toLowerCase().includes("oli mesin") ||
      focusedEval.component.name.toLowerCase().includes("oli samping") ||
      focusedEval.component.name.toLowerCase().includes("oli reducer")
    : false;

  const getPinPos = (area: AreaDef): PinPosition => {
    return vehicle.pinPositions?.[area.id] ?? area.defaultPos;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editPinsMode || !draggingArea || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.min(
      94,
      Math.max(6, Math.round(((e.clientX - rect.left) / rect.width) * 100))
    );
    const y = Math.min(
      94,
      Math.max(6, Math.round(((e.clientY - rect.top) / rect.height) * 100))
    );
    onSavePinPosition(draggingArea, { x, y });
  };

  return (
    <div className="space-y-4">
      {/* Top Area Pills + Pin Lock Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {AREAS.map((area) => {
            const active = selectedArea === area.id;
            const stat = areaStats.get(area.id);
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => {
                  setSelectedArea(area.id);
                  setFocusedComponentId(null);
                }}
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

        <button
          type="button"
          onClick={() => {
            setEditPinsMode((prev) => !prev);
            setDraggingArea(null);
          }}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            editPinsMode
              ? "border-accent bg-accent text-white"
              : "border-border-studio bg-bg-card text-text-secondary hover:text-text-primary"
          }`}
        >
          {editPinsMode ? (
            <>
              <Lock className="h-3.5 w-3.5" />
              <span>Kunci Pin</span>
            </>
          ) : (
            <>
              <Move className="h-3.5 w-3.5" />
              <span>Geser Pin</span>
            </>
          )}
        </button>
      </div>

      {/* 2-Column Split Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Technical Stage with BikeStage + Draggable Pins */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDraggingArea(null)}
          className="relative flex min-h-[340px] select-none items-center justify-center overflow-hidden rounded-2xl border border-border-studio bg-[#ECEAE3] p-6 dark:bg-[#262522] lg:col-span-7"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(24,24,27,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.06) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <div className="relative mx-auto flex w-full max-w-lg items-center justify-center">
            <BikeStage
              vehicleName={vehicle.name}
              vehicleClass={vehicle.vehicleClass}
              paintColor={vehicle.paintColor}
              photoDataUrl={photoDataUrl}
              xray={selectedArea !== "semua"}
              onOpenPhotoModal={onOpenPhotoModal}
              className="max-h-[320px] w-full"
            />

            {AREAS.filter((a) => a.id !== "semua").map((area) => {
              const stat = areaStats.get(area.id);
              if (!stat || stat.items.length === 0) return null;
              const color = statusColor(stat.status);
              const pos = getPinPos(area);
              const isSelected = selectedArea === area.id;
              const dimmed = selectedArea !== "semua" && !isSelected;

              return (
                <button
                  key={area.id}
                  type="button"
                  onPointerDown={() => {
                    if (editPinsMode) setDraggingArea(area.id);
                  }}
                  onClick={() => {
                    if (!editPinsMode) {
                      setSelectedArea(area.id);
                      setFocusedComponentId(null);
                    }
                  }}
                  title={area.label}
                  aria-label={`Pin ${area.label}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-sm transition-transform ${
                    editPinsMode ? "cursor-grab active:cursor-grabbing" : ""
                  } ${isSelected ? "scale-125" : "hover:scale-110"} ${
                    dimmed ? "opacity-40" : "opacity-100"
                  }`}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    backgroundColor: color,
                  }}
                >
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-40"
                    style={{ backgroundColor: color }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Component List + "Pelajari Komponen" Education Card */}
        <div className="flex flex-col gap-4 rounded-2xl border border-border-studio bg-bg-card p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-border-studio pb-2.5">
            <h2 className="text-sm font-bold text-text-primary">
              {activeMeta.label}
            </h2>
            <span className="num-mono text-xs font-semibold text-text-muted">
              {activeItems.length} komponen
            </span>
          </div>

          {/* Component Selector Pills inside Zone */}
          <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
            {activeItems.map((ev) => {
              const isFocused = focusedEval?.component.id === ev.component.id;
              return (
                <button
                  key={ev.component.id}
                  type="button"
                  onClick={() => setFocusedComponentId(ev.component.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    isFocused
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border-studio bg-bg-main text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: statusColor(ev.status) }}
                  />
                  <span>{ev.component.name}</span>
                </button>
              );
            })}
          </div>

          {/* Focused Component Status & Pelajari Komponen Card */}
          {focusedEval && knowledge && (
            <div className="space-y-3 rounded-xl border border-border-studio bg-bg-main p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-text-primary">
                    {focusedEval.component.name}
                  </div>
                  <div className="num-mono mt-0.5 text-xs text-text-secondary">
                    {focusedEval.kmRemaining <= 0
                      ? `Terlewat ${formatNumber(
                          Math.abs(focusedEval.kmRemaining)
                        )} km`
                      : `Sisa ${formatNumber(focusedEval.kmRemaining)} km`}{" "}
                    · Est. {formatDateID(focusedEval.nextServiceDate)}
                  </div>
                </div>
                <StatusBadge status={focusedEval.status} />
              </div>

              <div className="flex items-center gap-2.5">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-bg-secondary">
                  <div
                    className={`h-full rounded-full ${getStatusBarColor(
                      focusedEval.status
                    )}`}
                    style={{
                      width: `${Math.max(5, focusedEval.remainingPct)}%`,
                    }}
                  />
                </div>
                <span className="num-mono text-xs font-bold text-text-primary">
                  {focusedEval.remainingPct}%
                </span>
              </div>

              {/* Pelajari Komponen */}
              <div className="space-y-2 border-t border-border-studio pt-3 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-accent">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Pelajari Komponen</span>
                </div>
                <div>
                  <span className="font-semibold text-text-primary">
                    Fungsi:{" "}
                  </span>
                  <span className="text-text-secondary">
                    {knowledge.mainFunction}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-text-primary">
                    Cek Fisik:{" "}
                  </span>
                  <span className="text-text-secondary">
                    {knowledge.physicalCheck}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-text-primary">
                    Gejala Aus:{" "}
                  </span>
                  <span className="text-text-secondary">
                    {knowledge.wearSymptoms}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-text-primary">
                    Tips Pabrikan:{" "}
                  </span>
                  <span className="text-text-secondary">
                    {knowledge.oemTips}
                  </span>
                </div>

                {/* Rekomendasi Merek OEM & Aftermarket */}
                <div className="space-y-1.5 rounded-xl border border-border-studio bg-bg-main p-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Rekomendasi Merek
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="rounded bg-[#0F766E]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                      OEM
                    </span>
                    <span className="text-[11px] font-medium text-text-primary">
                      {knowledge.recommendedBrands.oem.join(", ")}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="rounded bg-[#D97706]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#B45309] dark:text-[#FBBF24]">
                      Harian
                    </span>
                    <span className="text-[11px] text-text-secondary">
                      {knowledge.recommendedBrands.aftermarketDaily.join(", ")}
                    </span>
                  </div>
                  {knowledge.recommendedBrands.performanceOrTouring && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="rounded bg-bg-card px-1.5 py-0.5 text-[10px] font-bold text-text-primary border border-border-studio">
                        Touring / Performa
                      </span>
                      <span className="text-[11px] text-text-secondary">
                        {knowledge.recommendedBrands.performanceOrTouring.join(
                          ", "
                        )}
                      </span>
                    </div>
                  )}
                </div>

                {/* Rekomendasi Oli Spesifik Mesin Motor */}
                {isOilComponentFocused && (
                  <div className="space-y-2 rounded-xl border border-[#0F766E]/30 bg-[#0F766E]/5 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-[#0F766E]">
                        Rekomendasi Oli · {oilRec.title}
                      </span>
                      <span className="num-mono rounded-full bg-[#0F766E] px-2 py-0.5 text-[10px] font-bold text-white">
                        {oilRec.sae} · {oilRec.capacity}
                      </span>
                    </div>
                    <div className="num-mono flex flex-wrap gap-1.5 text-[10px] font-semibold text-text-secondary">
                      <span className="rounded bg-bg-card px-1.5 py-0.5 border border-border-studio">
                        {oilRec.jaso}
                      </span>
                      <span className="rounded bg-bg-card px-1.5 py-0.5 border border-border-studio">
                        Min. {oilRec.apiMin}
                      </span>
                    </div>
                    <div className="space-y-1 text-[11px]">
                      <div>
                        <span className="font-bold text-text-primary">
                          OEM:{" "}
                        </span>
                        <span className="text-text-secondary">
                          {oilRec.tiers.oem.products.join(", ")}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-text-primary">
                          Harian Semi-Synth:{" "}
                        </span>
                        <span className="text-text-secondary">
                          {oilRec.tiers.dailySemiSynth.products.join(", ")}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-text-primary">
                          Full Synth / Ester:{" "}
                        </span>
                        <span className="text-text-secondary">
                          {oilRec.tiers.fullSynthEster.products.join(", ")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border-studio pt-3">
                <div className="flex flex-col">
                  <span className="num-mono text-xs font-semibold text-text-secondary">
                    Est. {formatRupiah(focusedEval.component.estimatedCost)}
                  </span>
                  <span className="num-mono text-[10px] text-text-muted">
                    Pasaran: {knowledge.estimatedCostRange}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickService(focusedEval.component.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  Catat Ganti
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
