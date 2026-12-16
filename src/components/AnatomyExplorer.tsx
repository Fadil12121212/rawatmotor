"use client";

import { useMemo, useRef, useState } from "react";
import {
  Lock,
  Move,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  Wrench,
} from "lucide-react";
import { CustomComponentModal } from "@/components/CustomComponentModal";
import type { MaintenanceComponent } from "@/types/rawatmotor";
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
import { FormattedNumberInput } from "@/components/FormattedNumberInput";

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
    label: "Mesin & Oli",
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
    label: "Kelistrikan",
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
    case "Belum dicatat":
      return "#71717A";
  }
}

function worstStatus(items: ComponentEvaluation[]): ComponentStatus {
  if (items.some((i) => i.status === "Terlewat")) return "Terlewat";
  if (items.some((i) => i.status === "Segera Ganti")) return "Segera Ganti";
  if (items.some((i) => i.status === "Aman")) return "Aman";
  return "Belum dicatat";
}

interface AnatomyExplorerProps {
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  photoDataUrl: string | null;
  onOpenPhotoModal: () => void;
  onSavePinPosition: (areaId: string, pos: PinPosition) => void;
  onQuickService: (componentId: string) => void;
  onUpdateComponentInterval: (
    componentId: string,
    intervalKm: number,
    intervalMonths: number
  ) => void;
  onAddComponent?: (comp: MaintenanceComponent) => void;
  onUpdateComponent?: (comp: MaintenanceComponent) => void;
  onDeleteComponent?: (componentId: string) => void;
}

export function AnatomyExplorer({
  vehicle,
  evaluations,
  photoDataUrl,
  onOpenPhotoModal,
  onSavePinPosition,
  onQuickService,
  onUpdateComponentInterval,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
}: AnatomyExplorerProps) {
  const [selectedArea, setSelectedArea] = useState<AreaId>("semua");
  const [focusedComponentId, setFocusedComponentId] = useState<string | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [editPinsMode, setEditPinsMode] = useState(false);
  const [draggingArea, setDraggingArea] = useState<AreaId | null>(null);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [editingCustomComp, setEditingCustomComp] =
    useState<MaintenanceComponent | null>(null);
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(
    null
  );
  const [scheduleKm, setScheduleKm] = useState<number>(2500);
  const [scheduleMonths, setScheduleMonths] = useState("");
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

  const activeItems = useMemo(() => {
    const raw = areaStats.get(selectedArea)?.items ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q || selectedArea !== "semua") return raw;
    return raw.filter((ev) => ev.component.name.toLowerCase().includes(q));
  }, [areaStats, selectedArea, searchQuery]);

  const activeMeta = AREAS.find((a) => a.id === selectedArea) ?? AREAS[0];
  const focusedEval =
    activeItems.find((e) => e.component.id === focusedComponentId) ??
    activeItems[0] ??
    null;

  const knowledge = focusedEval
    ? getComponentKnowledge(focusedEval.component.name, vehicle.name)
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
      {/* Top Bar: Single-Row Scrollable 6 Zone Filter Pills + Pin Lock */}
      <div className="flex items-center justify-between gap-2">
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1">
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
                  setSearchQuery("");
                }}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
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

        <div className="flex items-center gap-2">
          {onAddComponent && (
            <button
              type="button"
              onClick={() => {
                setEditingCustomComp(null);
                setCustomModalOpen(true);
              }}
              aria-label="Tambah komponen kustom"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border-studio bg-bg-card px-3.5 py-1.5 text-xs font-semibold text-accent transition-colors hover:border-accent md:min-h-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>+ Komponen</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditPinsMode((prev) => !prev);
              setDraggingArea(null);
            }}
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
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
      </div>

      {/* 2-Column Split Layout (lg:col-span-5 Left Stage+List | lg:col-span-7 Right Clean Detail) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: BikeStage + Zone Component List */}
        <div className="space-y-4 lg:col-span-5">
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingArea(null)}
            className="relative flex min-h-[260px] select-none items-center justify-center overflow-hidden rounded-2xl border border-border-studio bg-[#ECEAE3] p-5 dark:bg-[#262522]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(24,24,27,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.05) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          >
            <div className="relative mx-auto flex w-full max-w-md items-center justify-center">
              <BikeStage
                vehicleName={vehicle.name}
                vehicleClass={vehicle.vehicleClass}
                paintColor={vehicle.paintColor}
                photoDataUrl={photoDataUrl}
                xray={selectedArea !== "semua"}
                onOpenPhotoModal={onOpenPhotoModal}
                className="max-h-[240px] w-full"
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
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white transition-transform ${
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

          {/* Zone Component List */}
          <div className="overflow-hidden rounded-2xl border border-border-studio bg-bg-card">
            <div className="flex items-center justify-between border-b border-border-studio px-4 py-3">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                {activeMeta.label}
              </span>
              <span className="num-mono text-xs font-semibold text-text-muted">
                {activeItems.length} item
              </span>
            </div>

            {selectedArea === "semua" && (
              <div className="border-b border-border-studio px-3 py-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari suku cadang..."
                    className="w-full rounded-lg bg-bg-main py-1.5 pl-8 pr-3 text-xs text-text-primary outline-none placeholder:text-text-muted"
                  />
                </div>
              </div>
            )}

            <div className="max-h-72 divide-y divide-border-studio overflow-y-auto">
              {activeItems.map((ev) => {
                const isFocused = focusedEval?.component.id === ev.component.id;
                return (
                  <button
                    key={ev.component.id}
                    type="button"
                    onClick={() => setFocusedComponentId(ev.component.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-2 text-left text-xs transition-colors ${
                      isFocused
                        ? "bg-bg-secondary font-semibold text-text-primary"
                        : "text-text-secondary hover:bg-bg-main"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: statusColor(ev.status) }}
                      />
                      <span className="truncate">{ev.component.name}</span>
                    </span>
                    <span className="num-mono shrink-0 text-xs font-semibold text-text-primary">
                      {ev.remainingPct}%
                    </span>
                  </button>
                );
              })}
              {activeItems.length === 0 && (
                <div className="px-4 py-6 text-center text-xs text-text-muted">
                  Komponen tidak ditemukan.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Single Clean Component Detail Card (Zero Box-in-Box) */}
        <div className="lg:col-span-7">
          {focusedEval && knowledge ? (
            <div className="rounded-2xl border border-border-studio bg-bg-card p-5 sm:p-6">
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="editorial-heading text-lg font-bold text-text-primary">
                      {focusedEval.component.name}
                    </h2>
                    {focusedEval.component.isCustom && (
                      <span className="rounded-full border border-border-studio bg-bg-secondary px-2 py-0.5 text-[10px] font-semibold text-text-secondary">
                        Kustom
                      </span>
                    )}
                  </div>
                  <div className="num-mono mt-1 text-xs text-text-secondary">
                    {focusedEval.status === "Belum dicatat"
                      ? `Belum ada riwayat ganti · Interval ${formatNumber(
                          focusedEval.component.intervalKm
                        )} km / ${focusedEval.component.intervalMonths} bln`
                      : `${
                          focusedEval.kmRemaining <= 0
                            ? `Terlewat ${formatNumber(
                                Math.abs(focusedEval.kmRemaining)
                              )} km`
                            : `Sisa ${formatNumber(focusedEval.kmRemaining)} km`
                        } · Perkiraan ${formatDateID(focusedEval.nextServiceDate)}`}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={focusedEval.status} />
                  {focusedEval.component.isCustom && onUpdateComponent && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCustomComp(focusedEval.component);
                        setCustomModalOpen(true);
                      }}
                      aria-label={`Edit komponen ${focusedEval.component.name}`}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-border-studio bg-bg-main px-3 text-xs font-semibold text-text-primary hover:border-accent md:min-h-[40px]"
                    >
                      <span>Edit</span>
                    </button>
                  )}
                  {focusedEval.component.isCustom && onDeleteComponent && (
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          typeof window !== "undefined" &&
                          !window.confirm(
                            `Hapus komponen "${focusedEval.component.name}"?`
                          )
                        ) {
                          return;
                        }
                        onDeleteComponent(focusedEval.component.id);
                        setFocusedComponentId(null);
                      }}
                      aria-label={`Hapus komponen ${focusedEval.component.name}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg border border-border-studio bg-bg-main px-2.5 text-xs font-semibold text-[#E11D48] hover:bg-[#E11D48]/10 md:min-h-[40px] md:min-w-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Hapus</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (editingScheduleId === focusedEval.component.id) {
                        setEditingScheduleId(null);
                      } else {
                        setEditingScheduleId(focusedEval.component.id);
                        setScheduleKm(focusedEval.component.intervalKm);
                        setScheduleMonths(
                          String(focusedEval.component.intervalMonths)
                        );
                      }
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border-studio bg-bg-main px-3 text-xs font-semibold text-text-primary transition-colors hover:border-accent hover:text-accent"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>Ubah Jadwal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickService(focusedEval.component.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    <span>Catat Ganti</span>
                  </button>
                </div>
              </div>

              {/* Inline Custom Interval Editor */}
              {editingScheduleId === focusedEval.component.id && (
                <div className="mt-4 flex flex-wrap items-end gap-2.5 border-t border-border-studio pt-4">
                  <div className="w-32">
                    <label className="mb-1 block text-[11px] font-medium text-text-muted">
                      Interval (km)
                    </label>
                    <FormattedNumberInput
                      value={scheduleKm}
                      onChange={setScheduleKm}
                      unitType="km"
                      showReadableHint
                      className="w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                    />
                  </div>
                  <div className="w-24">
                    <label className="mb-1 block text-[11px] font-medium text-text-muted">
                      Interval (bulan)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={scheduleMonths}
                      onChange={(e) => setScheduleMonths(e.target.value)}
                      className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const km = Math.max(
                        100,
                        Math.round(scheduleKm || focusedEval.component.intervalKm)
                      );
                      const mo = Math.max(
                        1,
                        Math.round(
                          Number(scheduleMonths) || focusedEval.component.intervalMonths
                        )
                      );
                      onUpdateComponentInterval(focusedEval.component.id, km, mo);
                      setEditingScheduleId(null);
                    }}
                    className="h-8 rounded-lg bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-hover"
                  >
                    Simpan Jadwal
                  </button>
                  {!focusedEval.component.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        const defKm =
                          focusedEval.component.defaultIntervalKm ??
                          focusedEval.component.intervalKm;
                        const defMo =
                          focusedEval.component.defaultIntervalMonths ??
                          focusedEval.component.intervalMonths;
                        onUpdateComponentInterval(
                          focusedEval.component.id,
                          defKm,
                          defMo
                        );
                        setScheduleKm(defKm);
                        setScheduleMonths(String(defMo));
                        setEditingScheduleId(null);
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-studio px-2.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset Standar</span>
                    </button>
                  )}
                </div>
              )}

              {/* Progress Bar */}
              <div className="mt-4 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-bg-secondary">
                  <div
                    className={`h-full rounded-full ${getStatusBarColor(
                      focusedEval.status
                    )}`}
                    style={{
                      width: `${Math.max(4, focusedEval.remainingPct)}%`,
                    }}
                  />
                </div>
                <span className="num-mono text-xs font-bold text-text-primary">
                  {focusedEval.remainingPct}%
                </span>
              </div>

              {/* Clean Two-Column Replacement & Schedule Summary */}
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border-studio pt-4 sm:grid-cols-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                    Terakhir Diganti
                  </div>
                  <div className="num-mono mt-1 text-xs font-semibold text-text-primary">
                    {focusedEval.status === "Belum dicatat"
                      ? "Belum dicatat"
                      : focusedEval.isDateUnset
                        ? "Waktu belum diatur"
                        : `${focusedEval.daysSinceReplacedLabel} · ${focusedEval.lastReplacedFormatted}`}
                  </div>
                  <div className="num-mono text-[11px] text-text-secondary">
                    {focusedEval.status === "Belum dicatat"
                      ? "Catat ganti untuk mulai pantau"
                      : `pada ${formatNumber(focusedEval.component.lastServiceKm)} km`}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                    Jadwal Ganti Berikutnya
                  </div>
                  <div className="num-mono mt-1 text-xs font-semibold text-text-primary">
                    {focusedEval.status === "Belum dicatat" ? (
                      "Belum dijadwalkan"
                    ) : (
                      <>
                        {focusedEval.kmRemaining <= 0
                          ? `Terlewat ${formatNumber(
                              Math.abs(focusedEval.kmRemaining)
                            )} km`
                          : `${formatNumber(focusedEval.kmRemaining)} km lagi`}
                        {!focusedEval.isDateUnset && (
                          <>
                            {" / "}
                            {focusedEval.daysRemaining <= 0
                              ? `terlewat ${formatNumber(
                                  Math.abs(focusedEval.daysRemaining)
                                )} hari`
                              : `${formatNumber(focusedEval.daysRemaining)} hari lagi`}
                          </>
                        )}
                      </>
                    )}
                  </div>
                  <div className="num-mono text-[11px] text-text-secondary">
                    {focusedEval.status === "Belum dicatat"
                      ? `Interval ${formatNumber(
                          focusedEval.component.intervalKm
                        )} km / ${focusedEval.component.intervalMonths} bln`
                      : `Perkiraan ${focusedEval.dueDateFormatted} · ${focusedEval.dueReason}`}
                  </div>
                </div>
              </div>

              {/* Inspection Facts (Clean Horizontal Dividers) */}
              <div className="mt-5 divide-y divide-border-studio border-t border-border-studio">
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4">
                  <span className="w-28 shrink-0 text-xs font-medium text-text-muted">
                    Fungsi
                  </span>
                  <span className="text-sm leading-relaxed text-text-primary">
                    {knowledge.mainFunction}
                  </span>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4">
                  <span className="w-28 shrink-0 text-xs font-medium text-text-muted">
                    Cek Fisik
                  </span>
                  <span className="text-sm leading-relaxed text-text-primary">
                    {knowledge.physicalCheck}
                  </span>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4">
                  <span className="w-28 shrink-0 text-xs font-medium text-text-muted">
                    Gejala Aus
                  </span>
                  <span className="text-sm leading-relaxed text-text-primary">
                    {knowledge.wearSymptoms}
                  </span>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4">
                  <span className="w-28 shrink-0 text-xs font-medium text-text-muted">
                    Catatan Teknis
                  </span>
                  <span className="text-sm leading-relaxed text-text-primary">
                    {knowledge.oemTips}
                  </span>
                </div>
              </div>

              {/* Single Unified Recommendation Block */}
              {isOilComponentFocused ? (
                <div className="border-t border-border-studio pt-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                      Rekomendasi Oli · {oilRec.title}
                    </h3>
                    <span className="num-mono text-xs font-semibold text-accent">
                      {oilRec.sae} · {oilRec.capacity} · {oilRec.jaso} · Min.{" "}
                      {oilRec.apiMin}
                    </span>
                  </div>
                  <div className="divide-y divide-border-studio border-t border-border-studio">
                    <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                      <span className="w-28 shrink-0 text-xs font-semibold uppercase tracking-wider text-text-muted">
                        OEM
                      </span>
                      <span className="text-sm text-text-primary">
                        {oilRec.tiers.oem.products.join(", ")}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                      <span className="w-28 shrink-0 text-xs font-semibold uppercase tracking-wider text-text-muted">
                        Semi-Sintetis
                      </span>
                      <span className="text-sm text-text-primary">
                        {oilRec.tiers.dailySemiSynth.products.join(", ")}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                      <span className="w-28 shrink-0 text-xs font-semibold uppercase tracking-wider text-text-muted">
                        Full Sintetis
                      </span>
                      <span className="text-sm text-text-primary">
                        {oilRec.tiers.fullSynthEster.products.join(", ")}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border-t border-border-studio pt-4">
                  <div className="pb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Rekomendasi Merek Suku Cadang
                  </div>
                  <div className="divide-y divide-border-studio border-t border-border-studio">
                    <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                      <span className="w-28 shrink-0 text-xs font-semibold uppercase tracking-wider text-text-muted">
                        OEM
                      </span>
                      <span className="text-sm text-text-primary">
                        {knowledge.recommendedBrands.oem.join(", ")}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                      <span className="w-28 shrink-0 text-xs font-semibold uppercase tracking-wider text-text-muted">
                        Harian
                      </span>
                      <span className="text-sm text-text-primary">
                        {knowledge.recommendedBrands.aftermarketDaily.join(
                          ", "
                        )}
                      </span>
                    </div>
                    {knowledge.recommendedBrands.performanceOrTouring && (
                      <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                        <span className="w-28 shrink-0 text-xs font-semibold uppercase tracking-wider text-text-muted">
                          Touring
                        </span>
                        <span className="text-sm text-text-primary">
                          {knowledge.recommendedBrands.performanceOrTouring.join(
                            ", "
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border-studio pt-4 text-xs">
                <span className="num-mono font-semibold text-text-primary">
                  Perkiraan Biaya {formatRupiah(focusedEval.component.estimatedCost)}
                </span>
                <span className="num-mono text-text-muted">
                  Pasaran: {knowledge.estimatedCostRange}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-border-studio bg-bg-card p-6 text-xs text-text-muted">
              Pilih zona atau komponen untuk melihat detail inspeksi.
            </div>
          )}
        </div>
      </div>

      {customModalOpen && (
        <CustomComponentModal
          key={editingCustomComp?.id ?? "new-anatomy-custom"}
          open={customModalOpen}
          onClose={() => setCustomModalOpen(false)}
          currentOdometer={vehicle.currentOdometer}
          editingComponent={editingCustomComp}
          onSave={(comp) => {
            if (editingCustomComp && onUpdateComponent) {
              onUpdateComponent(comp);
            } else if (onAddComponent) {
              onAddComponent(comp);
            }
            setFocusedComponentId(comp.id);
          }}
        />
      )}
    </div>
  );
}
