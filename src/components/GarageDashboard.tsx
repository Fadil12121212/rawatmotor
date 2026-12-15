"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Cog,
  Disc,
  Droplets,
  Plus,
  ShieldAlert,
  SlidersHorizontal,
  Thermometer,
  Trash2,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  COMPONENT_CATEGORIES,
  PAINT_SWATCHES,
  getPaintSwatch,
} from "@/lib/presets";
import {
  createUniqueId,
  formatNumber,
  getCriticalBrakeAlerts,
  getTodayISO,
} from "@/lib/calculations";
import {
  ComponentCategory,
  ComponentEvaluation,
  ComponentStatus,
  MaintenanceComponent,
  PaintColorId,
  Vehicle,
} from "@/types/rawatmotor";
import { getStatusBarColor } from "@/components/StatusBadge";
import { AnatomyHotspot, MotorcycleSvg } from "@/components/MotorcycleSvg";

interface GarageDashboardProps {
  activeVehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  healthScore: number;
  onSelectPaint: (paint: PaintColorId) => void;
  onUpdateOdometer: (newOdometer: number, note?: string) => void;
  onQuickService: (componentId: string) => void;
  onAddComponent: (comp: MaintenanceComponent) => void;
  onUpdateComponent: (comp: MaintenanceComponent) => void;
  onDeleteComponent: (componentId: string) => void;
}

function CategoryIcon({ category }: { category: ComponentCategory }) {
  const cls = "h-4 w-4 shrink-0 text-[#0F766E]";
  switch (category) {
    case "Mesin & Pelumas":
      return <Droplets className={cls} />;
    case "CVT & Penggerak":
      return <Cog className={cls} />;
    case "Pengereman & Ban":
      return <Disc className={cls} />;
    case "Pendingin & Mesin":
      return <Thermometer className={cls} />;
    case "Kelistrikan":
      return <Zap className={cls} />;
  }
}

function statusHex(status: ComponentStatus): string {
  switch (status) {
    case "Aman":
      return "#059669";
    case "Segera Ganti":
      return "#D97706";
    case "Terlewat":
      return "#E11D48";
  }
}

function shortPartName(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("oli mesin")) return "Oli Mesin";
  if (lower.includes("oli gardan")) return "Oli Gardan";
  if (lower.includes("servis") && lower.includes("cvt")) return "Servis CVT";
  if (lower.includes("v-belt")) return "V-Belt CVT";
  if (lower.includes("kampas rem depan")) return "Kampas Rem Depan";
  if (lower.includes("kampas rem belakang")) return "Rem Belakang";
  if (lower.includes("air radiator")) return "Air Radiator";
  if (lower.includes("minyak rem")) return "Minyak Rem";
  if (lower.includes("aki")) return "Aki MF";
  if (lower.includes("ban")) return "Ban Motor";
  if (lower.includes("rantai")) return "Rantai & Gir";
  if (lower.includes("kopling")) return "Kampas Kopling";
  return name.split(" ").slice(0, 3).join(" ");
}

function RadialHealthGauge({ score }: { score: number }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 75 ? "#059669" : clamped >= 45 ? "#D97706" : "#E11D48";

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex h-[120px] w-[120px] items-center justify-center">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="var(--bg-secondary)"
            strokeWidth="10"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="num-mono absolute text-3xl font-extrabold tracking-tight text-text-primary">
          {clamped}%
        </span>
      </div>
      <span className="mt-2 text-xs font-semibold text-text-secondary">
        Kesehatan Motor
      </span>
    </div>
  );
}

export function GarageDashboard({
  activeVehicle,
  evaluations,
  healthScore,
  onSelectPaint,
  onUpdateOdometer,
  onQuickService,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
}: GarageDashboardProps) {
  const [editingOdo, setEditingOdo] = useState(false);
  const [odoInput, setOdoInput] = useState(
    String(activeVehicle.currentOdometer)
  );
  const [showAllParts, setShowAllParts] = useState(false);
  const [highlightedCategory, setHighlightedCategory] =
    useState<ComponentCategory | null>(null);

  // Custom / Adjust modal state
  const [lifespanModalOpen, setLifespanModalOpen] = useState(false);
  const [editingComp, setEditingComp] = useState<MaintenanceComponent | null>(
    null
  );
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] =
    useState<ComponentCategory>("Mesin & Pelumas");
  const [formIntervalKm, setFormIntervalKm] = useState("2500");
  const [formIntervalMonths, setFormIntervalMonths] = useState("2");
  const [formLastKm, setFormLastKm] = useState(
    String(activeVehicle.currentOdometer)
  );
  const [formLastDate, setFormLastDate] = useState(getTodayISO());
  const [formCost, setFormCost] = useState("65000");

  const paint = getPaintSwatch(activeVehicle.paintColor);
  const criticalBrakes = getCriticalBrakeAlerts(evaluations);

  const sortedEval = useMemo(() => {
    const base = [...evaluations].sort((a, b) => b.maxRatio - a.maxRatio);
    if (highlightedCategory) {
      return base.filter((e) => e.component.category === highlightedCategory);
    }
    return base;
  }, [evaluations, highlightedCategory]);

  const visibleEval = showAllParts ? sortedEval : sortedEval.slice(0, 3);

  const heroHotspots: AnatomyHotspot[] = useMemo(() => {
    const pickWorst = (cat: ComponentCategory) =>
      [...evaluations]
        .filter((e) => e.component.category === cat)
        .sort((a, b) => b.maxRatio - a.maxRatio)[0];

    const engine = pickWorst("Mesin & Pelumas");
    const brake = pickWorst("Pengereman & Ban");
    const cvt = pickWorst("CVT & Penggerak");

    const spots: AnatomyHotspot[] = [];
    if (engine) {
      spots.push({
        id: "Mesin & Pelumas",
        label: "Mesin",
        cx: 222,
        cy: 150,
        color: statusHex(engine.status),
        active: highlightedCategory === "Mesin & Pelumas",
      });
    }
    if (brake) {
      spots.push({
        id: "Pengereman & Ban",
        label: "Rem",
        cx: 332,
        cy: 180,
        color: statusHex(brake.status),
        active: highlightedCategory === "Pengereman & Ban",
      });
    }
    if (cvt) {
      spots.push({
        id: "CVT & Penggerak",
        label: "CVT",
        cx: 162,
        cy: 168,
        color: statusHex(cvt.status),
        active: highlightedCategory === "CVT & Penggerak",
      });
    }
    return spots;
  }, [evaluations, highlightedCategory]);

  const handleQuickAdd = (delta: number) => {
    const next = activeVehicle.currentOdometer + delta;
    setOdoInput(String(next));
    onUpdateOdometer(next, `+${delta} km`);
  };

  const handleManualOdoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.max(0, Math.round(Number(odoInput)));
    if (!Number.isNaN(parsed)) {
      onUpdateOdometer(parsed, "Manual");
    }
    setEditingOdo(false);
  };

  const openAdjustModal = (comp?: MaintenanceComponent) => {
    if (comp) {
      setEditingComp(comp);
      setFormName(comp.name);
      setFormCategory(comp.category);
      setFormIntervalKm(String(comp.intervalKm));
      setFormIntervalMonths(String(comp.intervalMonths));
      setFormLastKm(String(comp.lastServiceKm));
      setFormLastDate(comp.lastServiceDate);
      setFormCost(String(comp.estimatedCost));
    } else {
      setEditingComp(null);
      setFormName("");
      setFormCategory("Mesin & Pelumas");
      setFormIntervalKm("4000");
      setFormIntervalMonths("4");
      setFormLastKm(String(activeVehicle.currentOdometer));
      setFormLastDate(getTodayISO());
      setFormCost("50000");
    }
    setLifespanModalOpen(true);
  };

  const handleSaveLifespan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const payload: MaintenanceComponent = {
      id: editingComp?.id ?? createUniqueId("custom"),
      name: formName.trim(),
      category: formCategory,
      intervalKm: Math.max(100, Math.round(Number(formIntervalKm) || 2500)),
      intervalMonths: Math.max(1, Math.round(Number(formIntervalMonths) || 2)),
      lastServiceKm: Math.max(0, Math.round(Number(formLastKm) || 0)),
      lastServiceDate: formLastDate || getTodayISO(),
      estimatedCost: Math.max(0, Math.round(Number(formCost) || 0)),
      isCustom: editingComp ? editingComp.isCustom : true,
    };

    if (editingComp) {
      onUpdateComponent(payload);
    } else {
      onAddComponent(payload);
    }
    setLifespanModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* 1. Hero Split Card */}
      <section className="overflow-hidden rounded-2xl border border-border-studio bg-bg-card">
        <div className="grid grid-cols-1 divide-y divide-border-studio lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left: 3/4 Motor Illustration + Matching Helmet */}
          <div
            className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-7"
            style={{
              background: `radial-gradient(circle at 50% 60%, ${paint.hex}10, transparent 70%)`,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">
                {activeVehicle.name}
              </span>
              <span className="num-mono text-xs font-medium text-text-muted">
                {activeVehicle.plateNumber}
              </span>
            </div>

            <MotorcycleSvg
              paintColor={activeVehicle.paintColor}
              showHelmet
              hotspots={heroHotspots}
              onSelectHotspot={(catId) => {
                const cat = catId as ComponentCategory;
                setHighlightedCategory((prev) => (prev === cat ? null : cat));
              }}
              className="mx-auto my-2 h-52 w-full max-w-md sm:h-56"
            />

            {highlightedCategory ? (
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-accent">
                  {highlightedCategory}
                </span>
                <button
                  type="button"
                  onClick={() => setHighlightedCategory(null)}
                  className="text-text-muted hover:text-text-primary"
                >
                  Reset
                </button>
              </div>
            ) : (
              <div className="h-4" />
            )}
          </div>

          {/* Right: Health & Odometer Cockpit */}
          <div className="flex flex-col divide-y divide-border-studio lg:col-span-5">
            {/* Top: Radial Health Gauge */}
            <div className="flex flex-1 items-center justify-center p-5 sm:p-6">
              <RadialHealthGauge score={healthScore} />
            </div>

            {/* Bottom: Digital Odometer + Quick Pills + Paint Match */}
            <div className="space-y-4 p-5 sm:p-6">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  Odometer Saat Ini
                </div>

                {editingOdo ? (
                  <form
                    onSubmit={handleManualOdoSubmit}
                    className="mt-1 flex items-center gap-2"
                  >
                    <input
                      type="number"
                      value={odoInput}
                      onChange={(e) => setOdoInput(e.target.value)}
                      min={0}
                      autoFocus
                      className="num-mono w-36 rounded-lg border border-accent bg-bg-main px-2.5 py-1 text-xl font-bold text-text-primary outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-accent p-1.5 text-white hover:bg-accent-hover"
                      aria-label="Simpan odometer"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingOdo(false)}
                      className="rounded-lg border border-border-studio p-1.5 text-text-muted"
                      aria-label="Batal"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setOdoInput(String(activeVehicle.currentOdometer));
                      setEditingOdo(true);
                    }}
                    title="Klik untuk ubah odometer"
                    className="num-mono mt-0.5 text-left text-3xl font-extrabold tracking-tight text-text-primary hover:text-accent"
                  >
                    {formatNumber(activeVehicle.currentOdometer)}{" "}
                    <span className="text-base font-semibold text-text-muted">
                      km
                    </span>
                  </button>
                )}
              </div>

              {/* 3 Quick Pills */}
              <div className="flex items-center gap-2">
                {[10, 25, 50].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleQuickAdd(d)}
                    className="num-mono rounded-full bg-bg-secondary px-3.5 py-1.5 text-xs font-bold text-text-primary transition-colors hover:bg-accent hover:text-white"
                  >
                    +{d}
                  </button>
                ))}
              </div>

              {/* 6 Paint Match Dots */}
              <div
                className="flex items-center gap-2 pt-1"
                role="radiogroup"
                aria-label="Paint Match"
              >
                {PAINT_SWATCHES.map((sw) => {
                  const selected =
                    (activeVehicle.paintColor ?? "teal") === sw.id;
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => onSelectPaint(sw.id)}
                      title={sw.label}
                      aria-label={`Warna ${sw.label}`}
                      aria-checked={selected}
                      role="radio"
                      className={`h-5 w-5 rounded-full border transition-transform ${
                        selected
                          ? "scale-110 ring-2 ring-accent ring-offset-2 ring-offset-bg-card"
                          : "border-black/15 hover:scale-105"
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Conditional Critical Brake Alert Strip */}
      {criticalBrakes.length > 0 && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl bg-[#E11D48] px-5 py-3 text-white"
        >
          <div className="flex items-center gap-2.5 text-xs font-bold">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>
              Rem Kritis:{" "}
              {criticalBrakes
                .map((b) => `${shortPartName(b.component.name)} (${b.remainingPct}%)`)
                .join(", ")}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onQuickService(criticalBrakes[0].component.id)}
            className="shrink-0 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#E11D48] hover:bg-white/90"
          >
            Catat Ganti
          </button>
        </div>
      )}

      {/* 3. Bento Grid Component Cards */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {visibleEval.map((ev) => {
          const c = ev.component;
          const statusWord =
            ev.status === "Aman"
              ? "Sisa"
              : ev.status === "Segera Ganti"
              ? "Perlu Ganti"
              : "Terlewat";
          const statusColor =
            ev.status === "Aman"
              ? "text-text-muted"
              : ev.status === "Segera Ganti"
              ? "text-[#D97706]"
              : "text-[#E11D48]";

          return (
            <div
              key={c.id}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-border-studio bg-bg-card p-5"
            >
              {/* Top: Icon + Short Name + Catat Ganti button */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CategoryIcon category={c.category} />
                  <h3 className="text-sm font-bold text-text-primary">
                    {shortPartName(c.name)}
                  </h3>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openAdjustModal(c)}
                    className="rounded-lg p-1.5 text-text-muted opacity-0 transition-opacity hover:bg-bg-secondary hover:text-text-primary group-hover:opacity-100"
                    aria-label={`Atur ${c.name}`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteComponent(c.id)}
                    className="rounded-lg p-1.5 text-text-muted opacity-0 transition-opacity hover:bg-[#E11D48]/10 hover:text-[#E11D48] group-hover:opacity-100"
                    aria-label={`Hapus ${c.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickService(c.id)}
                    title="Catat Ganti"
                    aria-label={`Catat Ganti ${c.name}`}
                    className="rounded-lg border border-border-studio bg-bg-main p-1.5 text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Middle: Remaining KM + Short Status */}
              <div className="flex items-baseline justify-between gap-2">
                <span className="num-mono text-2xl font-extrabold tracking-tight text-text-primary">
                  {ev.kmRemaining <= 0
                    ? `-${formatNumber(Math.abs(ev.kmRemaining))}`
                    : formatNumber(ev.kmRemaining)}{" "}
                  <span className="text-xs font-semibold text-text-muted">
                    km
                  </span>
                </span>
                <span className={`text-xs font-bold ${statusColor}`}>
                  {statusWord}
                </span>
              </div>

              {/* Bottom: Thick Progress Bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-bg-secondary">
                <div
                  className={`h-full rounded-full ${getStatusBarColor(
                    ev.status
                  )}`}
                  style={{ width: `${Math.max(5, ev.remainingPct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Compact Footer Controls for Bento Grid */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowAllParts((prev) => !prev)}
          className="rounded-full border border-border-studio bg-bg-card px-4 py-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
        >
          {showAllParts
            ? "Ringkas (3)"
            : `Semua Komponen (${sortedEval.length})`}
        </button>
        <button
          type="button"
          onClick={() => openAdjustModal()}
          className="inline-flex items-center gap-1 rounded-full border border-border-studio bg-bg-card px-4 py-1.5 text-xs font-semibold text-accent hover:border-accent"
        >
          <Plus className="h-3.5 w-3.5" />
          Komponen
        </button>
      </div>

      {/* Adjust / Add Custom Component Modal */}
      {lifespanModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-studio bg-bg-card">
            <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
              <h3 className="text-sm font-bold text-text-primary">
                {editingComp ? editingComp.name : "Komponen Kustom"}
              </h3>
              <button
                type="button"
                onClick={() => setLifespanModalOpen(false)}
                className="rounded-lg p-1 text-text-muted hover:bg-bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveLifespan} className="space-y-3 p-5">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Nama Komponen
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Kategori
                </label>
                <select
                  value={formCategory}
                  onChange={(e) =>
                    setFormCategory(e.target.value as ComponentCategory)
                  }
                  className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                >
                  {COMPONENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-secondary">
                    Interval (km)
                  </label>
                  <input
                    type="number"
                    value={formIntervalKm}
                    onChange={(e) => setFormIntervalKm(e.target.value)}
                    min={100}
                    className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-secondary">
                    Interval (bulan)
                  </label>
                  <input
                    type="number"
                    value={formIntervalMonths}
                    onChange={(e) => setFormIntervalMonths(e.target.value)}
                    min={1}
                    className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-secondary">
                    Servis Terakhir (km)
                  </label>
                  <input
                    type="number"
                    value={formLastKm}
                    onChange={(e) => setFormLastKm(e.target.value)}
                    min={0}
                    className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-secondary">
                    Tanggal Terakhir
                  </label>
                  <input
                    type="date"
                    value={formLastDate}
                    onChange={(e) => setFormLastDate(e.target.value)}
                    className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Estimasi Biaya (Rp)
                </label>
                <input
                  type="number"
                  value={formCost}
                  onChange={(e) => setFormCost(e.target.value)}
                  min={0}
                  step={1000}
                  className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-border-studio pt-3">
                <button
                  type="button"
                  onClick={() => setLifespanModalOpen(false)}
                  className="rounded-lg border border-border-studio px-3.5 py-2 text-xs font-medium text-text-secondary"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
