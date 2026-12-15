"use client";

import { useMemo, useState } from "react";
import { Layers, Wrench } from "lucide-react";
import { getPaintSwatch } from "@/lib/presets";
import { formatNumber } from "@/lib/calculations";
import {
  ComponentEvaluation,
  ComponentStatus,
  PaintColorId,
} from "@/types/rawatmotor";
import { StatusBadge, getStatusBarColor } from "@/components/StatusBadge";

type AnatomyAreaId =
  | "ikhtisar"
  | "mesin"
  | "pendingin"
  | "cairan"
  | "roda"
  | "transmisi";

interface AnatomyAreaMeta {
  id: AnatomyAreaId;
  label: string;
  description: string;
  cx: number;
  cy: number;
  matchesComponent: (name: string, category: string) => boolean;
}

const ANATOMY_AREAS: AnatomyAreaMeta[] = [
  {
    id: "ikhtisar",
    label: "Ikhtisar",
    description:
      "Tampilan menyeluruh seluruh sistem vital sepeda motor Anda.",
    cx: 210,
    cy: 115,
    matchesComponent: () => true,
  },
  {
    id: "mesin",
    label: "Mesin",
    description:
      "Pelumasan ruang bakar & pengapian untuk menjaga suhu kerja mesin tetap halus.",
    cx: 215,
    cy: 146,
    matchesComponent: (name, cat) =>
      name.toLowerCase().includes("oli mesin") ||
      name.toLowerCase().includes("busi") ||
      (cat === "Mesin & Pelumas" &&
        !name.toLowerCase().includes("filter udara") &&
        !name.toLowerCase().includes("gardan")),
  },
  {
    id: "pendingin",
    label: "Pendingin & Intake",
    description:
      "Menjaga suplai udara bersih ke ruang bakar dan kestabilan suhu radiator.",
    cx: 292,
    cy: 126,
    matchesComponent: (name, cat) =>
      cat === "Pendingin & Mesin" ||
      name.toLowerCase().includes("filter udara") ||
      name.toLowerCase().includes("radiator") ||
      name.toLowerCase().includes("coolant"),
  },
  {
    id: "cairan",
    label: "Cairan & Aki",
    description:
      "Sistem kelistrikan starter/injeksi serta fluida hidrolik rem dan gardan.",
    cx: 318,
    cy: 64,
    matchesComponent: (name, cat) =>
      cat === "Kelistrikan" ||
      name.toLowerCase().includes("aki") ||
      name.toLowerCase().includes("minyak rem") ||
      name.toLowerCase().includes("oli gardan"),
  },
  {
    id: "roda",
    label: "Roda & Rem",
    description:
      "Daya cengkeram ban ke aspal dan respons pengereman depan maupun belakang.",
    cx: 88,
    cy: 170,
    matchesComponent: (name, cat) =>
      cat === "Pengereman & Ban" && !name.toLowerCase().includes("minyak rem"),
  },
  {
    id: "transmisi",
    label: "Transmisi / CVT",
    description:
      "Penyaluran tenaga dari mesin ke roda belakang melalui V-Belt, roller, atau rantai.",
    cx: 142,
    cy: 158,
    matchesComponent: (_name, cat) => cat === "CVT & Penggerak",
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

function getComponentRoleText(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("oli mesin"))
    return "Melumasi piston, noken as, dan meredam panas gesekan mesin.";
  if (lower.includes("gardan"))
    return "Melumasi gir reduksi belakang agar tidak berdengung atau aus.";
  if (lower.includes("cvt"))
    return "Membersihkan debu kampas ganda dan menjaga akselerasi bebas gredek.";
  if (lower.includes("v-belt") || lower.includes("roller"))
    return "Menyalurkan putaran mesin ke puli belakang dengan rasio halus.";
  if (lower.includes("rantai") || lower.includes("gir"))
    return "Meneruskan torsi transmisi ke roda belakang secara presisi.";
  if (lower.includes("kampas rem"))
    return "Menghasilkan gesekan pengereman aman pada cakram atau tromol.";
  if (lower.includes("minyak rem"))
    return "Menyalurkan tekanan tuas rem tanpa gelembung uap panas.";
  if (lower.includes("ban"))
    return "Menjaga traksi pengereman dan stabilitas manuver di jalan basah.";
  if (lower.includes("radiator") || lower.includes("coolant"))
    return "Menyerap panas berlebih dari silinder mesin berpendingin cairan.";
  if (lower.includes("filter udara"))
    return "Menyaring debu sebelum masuk ke ruang pembakaran agar irit BBM.";
  if (lower.includes("aki"))
    return "Menyuplai arus stabil untuk starter elektrik, ECU, dan lampu.";
  if (lower.includes("busi"))
    return "Memercikkan api pengapian agar pembakaran sempurna dan mudah distarter.";
  return "Menjaga performa, keandalan, dan keamanan berkendara harian.";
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
  const [activeArea, setActiveArea] = useState<AnatomyAreaId>("ikhtisar");
  const paint = getPaintSwatch(paintColor);
  const isXray = activeArea !== "ikhtisar";

  const areaStats = useMemo(() => {
    const map = new Map<
      AnatomyAreaId,
      { items: ComponentEvaluation[]; status: ComponentStatus }
    >();
    for (const area of ANATOMY_AREAS) {
      const items = evaluations
        .filter((ev) =>
          area.matchesComponent(ev.component.name, ev.component.category)
        )
        .sort((a, b) => b.maxRatio - a.maxRatio);
      map.set(area.id, { items, status: worstStatus(items) });
    }
    return map;
  }, [evaluations]);

  const currentAreaMeta =
    ANATOMY_AREAS.find((a) => a.id === activeArea) ?? ANATOMY_AREAS[0];
  const currentItems = (areaStats.get(activeArea)?.items ?? []).slice(
    0,
    activeArea === "ikhtisar" ? 5 : 10
  );

  return (
    <section
      id="jelajahi-anatomi"
      className="rounded-2xl border border-border-studio bg-bg-card p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-accent">
            <Layers className="h-3.5 w-3.5" />
            <span>SELURUH MESIN</span>
          </div>
          <h2 className="editorial-heading mt-1 text-2xl font-extrabold text-text-primary sm:text-3xl">
            Setiap komponen, di genggamanmu.
          </h2>
        </div>
        <p className="max-w-md text-xs text-text-secondary">
          Pilih area untuk mengaktifkan mode <strong>X-ray bodi</strong> dan
          memeriksa kesehatan komponen di dalamnya.
        </p>
      </div>

      {/* Area Selector Pills */}
      <div className="mb-5 flex flex-wrap gap-2">
        {ANATOMY_AREAS.map((area) => {
          const active = activeArea === area.id;
          const stat = areaStats.get(area.id);
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => setActiveArea(area.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-accent bg-accent text-white"
                  : "border-border-studio bg-bg-main text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
              }`}
            >
              {area.id !== "ikhtisar" && (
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Layered Paint-Matched SVG Schematic with X-Ray Mode */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-border-studio bg-bg-main p-5 lg:col-span-7">
          <div className="mb-2 flex w-full items-center justify-between text-[11px] text-text-muted">
            <span>
              Warna Bodi:{" "}
              <strong className="text-text-primary">{paint.label}</strong>
            </span>
            <span>{isXray ? "Mode X-Ray Aktif" : "Tampilan Standar"}</span>
          </div>

          <svg
            viewBox="0 0 420 235"
            className="h-60 w-full max-w-lg select-none"
            role="img"
            aria-label="Eksplorasi anatomi motor interaktif"
          >
            {/* Ground */}
            <line
              x1="28"
              y1="208"
              x2="392"
              y2="208"
              stroke="currentColor"
              className="text-border-studio"
              strokeWidth="1.5"
            />

            {/* Wheels */}
            <g opacity={activeArea === "roda" || !isXray ? 1 : 0.45}>
              <circle
                cx="92"
                cy="162"
                r="42"
                fill="none"
                stroke="currentColor"
                className="text-text-primary"
                strokeWidth="8"
              />
              <circle
                cx="92"
                cy="162"
                r="18"
                fill="none"
                stroke="currentColor"
                className="text-border-studio"
                strokeWidth="2.5"
              />
              <circle
                cx="326"
                cy="162"
                r="42"
                fill="none"
                stroke="currentColor"
                className="text-text-primary"
                strokeWidth="8"
              />
              <circle
                cx="326"
                cy="162"
                r="18"
                fill="none"
                stroke="currentColor"
                className="text-border-studio"
                strokeWidth="2.5"
              />
            </g>

            {/* Internal Frame & Engine (revealed in X-ray) */}
            <g opacity={isXray ? 1 : 0.55}>
              <path
                d="M 92 162 L 154 118 L 266 138 L 326 162 M 154 118 L 284 72"
                fill="none"
                stroke="currentColor"
                className="text-text-muted"
                strokeWidth="3"
                strokeDasharray="4 3"
              />
              <rect
                x="168"
                y="126"
                width="74"
                height="40"
                rx="10"
                fill="var(--bg-secondary)"
                stroke="currentColor"
                className="text-text-secondary"
                strokeWidth="2.5"
              />
              <path
                d="M 92 162 L 168 156"
                fill="none"
                stroke="currentColor"
                className="text-text-secondary"
                strokeWidth="3.5"
              />
            </g>

            {/* Paint-Matched Outer Bodywork (semi-transparent when X-ray active) */}
            <g
              opacity={isXray ? 0.24 : 0.92}
              className="transition-opacity duration-300"
            >
              <path
                d="M 70 96 C 105 84, 150 86, 178 106 L 254 114 L 278 68 L 308 66 L 296 124 L 258 148 L 146 146 L 82 118 Z"
                fill={paint.hex}
                stroke="currentColor"
                className="text-text-primary/25"
                strokeWidth="2"
              />
              {/* Seat */}
              <path
                d="M 88 88 C 122 80, 165 82, 186 96 L 176 106 L 84 96 Z"
                fill="#27272A"
              />
              {/* Handlebar */}
              <path
                d="M 278 68 L 266 52 L 298 54"
                fill="none"
                stroke="#27272A"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>

            {/* Interactive Area Hotspots */}
            {ANATOMY_AREAS.filter((a) => a.id !== "ikhtisar").map((area) => {
              const stat = areaStats.get(area.id);
              const color = statusColor(stat?.status ?? "Aman");
              const isSelected = activeArea === area.id;
              const dimmed = isXray && !isSelected;

              return (
                <g
                  key={area.id}
                  onClick={() => setActiveArea(area.id)}
                  className="cursor-pointer"
                  opacity={dimmed ? 0.35 : 1}
                >
                  {isSelected && (
                    <circle
                      cx={area.cx}
                      cy={area.cy}
                      r="18"
                      fill={color}
                      fillOpacity="0.22"
                      stroke={color}
                      strokeWidth="2"
                    />
                  )}
                  <circle
                    cx={area.cx}
                    cy={area.cy}
                    r="9"
                    fill={color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <rect
                    x={area.cx - 38}
                    y={area.cy + 14}
                    width="76"
                    height="18"
                    rx="4"
                    fill={isSelected ? "#0F766E" : "var(--bg-card)"}
                    stroke={isSelected ? "#0F766E" : "var(--border-color)"}
                    strokeWidth="1"
                  />
                  <text
                    x={area.cx}
                    y={area.cy + 26}
                    textAnchor="middle"
                    className={`text-[8.5px] font-semibold ${
                      isSelected ? "fill-white" : "fill-text-primary"
                    }`}
                  >
                    {area.label.split(" ")[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right: Component Function & Status Detail */}
        <div className="flex flex-col justify-between rounded-xl border border-border-studio bg-bg-main p-4 lg:col-span-5">
          <div>
            <div className="border-b border-border-studio pb-3">
              <h3 className="text-sm font-bold text-text-primary">
                {currentAreaMeta.label}
              </h3>
              <p className="mt-1 text-xs text-text-secondary">
                {currentAreaMeta.description}
              </p>
            </div>

            <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {currentItems.length === 0 ? (
                <p className="py-6 text-center text-xs text-text-muted">
                  Tidak ada komponen pada area ini untuk tipe motor aktif.
                </p>
              ) : (
                currentItems.map((ev) => (
                  <div
                    key={ev.component.id}
                    className="rounded-lg border border-border-studio bg-bg-card p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-text-primary">
                          {ev.component.name}
                        </div>
                        <p className="mt-0.5 text-[11px] text-text-muted">
                          {getComponentRoleText(ev.component.name)}
                        </p>
                      </div>
                      <StatusBadge status={ev.status} />
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-text-secondary">
                      <span className="num-mono">
                        Interval: {formatNumber(ev.component.intervalKm)} km /{" "}
                        {ev.component.intervalMonths} bln
                      </span>
                      <span className="num-mono font-bold text-text-primary">
                        {ev.remainingPct}%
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
                        Catat Servis
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
