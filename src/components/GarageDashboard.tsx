"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  CalendarPlus,
  Check,
  Cog,
  Disc,
  Droplets,
  Plus,
  RefreshCw,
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
  calculateHealthSummary,
  createUniqueId,
  formatNumber,
  getCriticalBrakeAlerts,
  getTodayISO,
  getUnrecordedBrakeAlerts,
  sortEvaluationsForDisplay,
} from "@/lib/calculations";
import {
  downloadServiceReminderIcs,
  downloadStnkReminderIcs,
} from "@/lib/icsCalendar";
import {
  ComponentCategory,
  ComponentEvaluation,
  ComponentStatus,
  HealthSummary,
  MaintenanceComponent,
  PaintColorId,
  Vehicle,
} from "@/types/rawatmotor";
import { StatusBadge, getStatusBarColor } from "@/components/StatusBadge";
import { BikeStage } from "@/components/BikeStage";
import { FormattedNumberInput } from "@/components/FormattedNumberInput";

interface GarageDashboardProps {
  activeVehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  healthScore: number;
  healthSummary?: HealthSummary;
  dailyKm?: number;
  isAdaptiveFuelDailyKm?: boolean;
  photoDataUrl: string | null;
  onOpenPhotoModal: () => void;
  onOpenEditVehicle: () => void;
  onRenewStnk: () => void;
  onSelectPaint: (paint: PaintColorId) => void;
  onUpdateOdometer: (newOdometer: number, note?: string) => void;
  onQuickService: (componentId: string) => void;
  onAddComponent: (comp: MaintenanceComponent) => void;
  onUpdateComponent: (comp: MaintenanceComponent) => void;
  onUpdateComponentInterval: (
    componentId: string,
    intervalKm: number,
    intervalMonths: number
  ) => void;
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
    case "Belum dicatat":
      return "#71717A";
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

function RadialHealthGauge({ summary }: { summary: HealthSummary }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const hasScore = summary.isEnoughData && summary.score !== null;
  const clamped = hasScore ? Math.max(0, Math.min(100, summary.score!)) : 0;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor = !hasScore
    ? "var(--bg-secondary)"
    : clamped >= 75
      ? "#059669"
      : clamped >= 45
        ? "#D97706"
        : "#E11D48";

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="relative flex h-[108px] w-[108px] items-center justify-center">
        <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90">
          <circle
            cx="54"
            cy="54"
            r={radius}
            fill="none"
            stroke="var(--bg-secondary)"
            strokeWidth="9"
          />
          {hasScore && (
            <circle
              cx="54"
              cy="54"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          )}
        </svg>
        {hasScore ? (
          <span className="num-mono absolute text-2xl font-extrabold tracking-tight text-text-primary">
            {clamped}%
          </span>
        ) : (
          <span className="absolute px-3 text-[11px] font-bold leading-tight text-text-secondary">
            Belum cukup data
          </span>
        )}
      </div>
      <span className="mt-1.5 text-xs font-semibold text-text-secondary">
        Kesehatan Motor
      </span>
      <span className="num-mono mt-0.5 text-[11px] text-text-muted">
        {summary.recordedCount} dari {summary.totalCount} komponen tercatat
      </span>
    </div>
  );
}

export function GarageDashboard({
  activeVehicle,
  evaluations,
  healthScore,
  healthSummary,
  dailyKm,
  isAdaptiveFuelDailyKm,
  photoDataUrl,
  onOpenPhotoModal,
  onOpenEditVehicle,
  onRenewStnk,
  onSelectPaint,
  onUpdateOdometer,
  onQuickService,
  onAddComponent,
  onUpdateComponent,
  onUpdateComponentInterval,
  onDeleteComponent,
}: GarageDashboardProps) {
  const [editingDrawerId, setEditingDrawerId] = useState<string | null>(null);
  const [drawerIntervalKm, setDrawerIntervalKm] = useState<number>(2500);
  const [drawerIntervalMonths, setDrawerIntervalMonths] = useState("");
  const [editingOdo, setEditingOdo] = useState(false);
  const [odoInput, setOdoInput] = useState<number>(
    activeVehicle.currentOdometer
  );
  const [odoJumpWarning, setOdoJumpWarning] = useState<number | null>(null);
  const [allPartsModalOpen, setAllPartsModalOpen] = useState(false);
  const [drawerFilter, setDrawerFilter] = useState<string>("Semua");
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
  const [formIntervalKm, setFormIntervalKm] = useState<number>(2500);
  const [formIntervalMonths, setFormIntervalMonths] = useState("2");
  const [formLastKm, setFormLastKm] = useState<number>(
    activeVehicle.currentOdometer
  );
  const [formLastDate, setFormLastDate] = useState(getTodayISO());
  const [formCost, setFormCost] = useState<number>(65000);

  const paint = getPaintSwatch(activeVehicle.paintColor);
  const criticalBrakes = getCriticalBrakeAlerts(evaluations);
  const unrecordedBrakes = getUnrecordedBrakeAlerts(evaluations);
  const resolvedHealthSummary = useMemo(
    () => healthSummary ?? calculateHealthSummary(evaluations),
    [healthSummary, evaluations]
  );
  void healthScore;

  const stnkStatus = useMemo(() => {
    const annual = activeVehicle.stnkAnnualExpiry;
    const fiveYr = activeVehicle.stnkFiveYearExpiry;
    const sim = activeVehicle.simExpiry;
    if (!annual && !fiveYr && !sim) return null;

    const todayMs = new Date(`${getTodayISO()}T00:00:00`).getTime();
    const MS_DAY = 1000 * 60 * 60 * 24;
    const calcDays = (iso?: string) => {
      if (!iso) return null;
      const ms = new Date(`${iso}T00:00:00`).getTime();
      if (Number.isNaN(ms)) return null;
      return Math.round((ms - todayMs) / MS_DAY);
    };

    const annualDays = calcDays(annual);
    const fiveYrDays = calcDays(fiveYr);
    const simDays = calcDays(sim);

    const candidates: { type: "annual" | "fiveYr" | "sim"; days: number }[] = [];
    if (annualDays !== null) candidates.push({ type: "annual", days: annualDays });
    if (fiveYrDays !== null) candidates.push({ type: "fiveYr", days: fiveYrDays });
    if (simDays !== null) candidates.push({ type: "sim", days: simDays });
    if (candidates.length === 0) return null;

    candidates.sort((a, b) => a.days - b.days);
    const nearest = candidates[0];
    const isSim = nearest.type === "sim";

    let badgeLabel = isSim
      ? `SIM C · ${nearest.days} hari`
      : `STNK · ${nearest.days} hari`;
    let badgeClass =
      "border-[#059669]/30 bg-[#059669]/10 text-[#059669] dark:text-[#34D399]";

    if (nearest.days <= 0) {
      badgeLabel = isSim ? "SIM C Terlewat" : "Pajak Terlewat";
      badgeClass =
        "border-[#E11D48]/30 bg-[#E11D48]/10 text-[#E11D48] dark:text-[#FB7185]";
    } else if (nearest.days <= 30) {
      badgeLabel = isSim
        ? `SIM C ${nearest.days} hari lagi`
        : `Pajak ${nearest.days} hari lagi`;
      badgeClass =
        "border-[#D97706]/30 bg-[#D97706]/10 text-[#B45309] dark:text-[#FBBF24]";
    } else if (fiveYrDays !== null && fiveYrDays <= 60) {
      badgeLabel = "Kaleng 5 Thn";
    }

    const stnkMinDays = Math.min(
      annualDays ?? Number.POSITIVE_INFINITY,
      fiveYrDays ?? Number.POSITIVE_INFINITY
    );

    return {
      nearestDays: nearest.days,
      badgeLabel,
      badgeClass,
      showRenew: stnkMinDays <= 30,
    };
  }, [
    activeVehicle.stnkAnnualExpiry,
    activeVehicle.stnkFiveYearExpiry,
    activeVehicle.simExpiry,
  ]);

  const sortedEval = useMemo(() => {
    const base = sortEvaluationsForDisplay(evaluations);
    if (highlightedCategory) {
      return base.filter((e) => e.component.category === highlightedCategory);
    }
    return base;
  }, [evaluations, highlightedCategory]);

  const visibleEval = sortedEval.slice(0, 3);

  const drawerEval = useMemo(() => {
    if (drawerFilter === "Semua") return sortedEval;
    if (drawerFilter === "Perlu Servis") {
      return sortedEval.filter(
        (e) => e.status === "Terlewat" || e.status === "Segera Ganti"
      );
    }
    if (drawerFilter === "Pelumas") {
      return sortedEval.filter((e) =>
        e.component.name.toLowerCase().includes("oli")
      );
    }
    if (drawerFilter === "Penggerak") {
      return sortedEval.filter((e) => e.component.category === "CVT & Penggerak");
    }
    if (drawerFilter === "Mesin & Intake") {
      return sortedEval.filter(
        (e) =>
          e.component.category === "Mesin & Pelumas" ||
          e.component.category === "Pendingin & Mesin"
      );
    }
    if (drawerFilter === "Rem & Kaki-Kaki") {
      return sortedEval.filter(
        (e) => e.component.category === "Pengereman & Ban"
      );
    }
    if (drawerFilter === "Kelistrikan") {
      return sortedEval.filter((e) => e.component.category === "Kelistrikan");
    }
    return sortedEval;
  }, [sortedEval, drawerFilter]);

  const heroHotspots = useMemo(() => {
    const pickWorst = (cat: ComponentCategory) =>
      [...evaluations]
        .filter((e) => e.component.category === cat)
        .sort((a, b) => b.maxRatio - a.maxRatio)[0];

    const engine = pickWorst("Mesin & Pelumas");
    const brake = pickWorst("Pengereman & Ban");
    const aki = pickWorst("Kelistrikan");
    const cvt = pickWorst("CVT & Penggerak");

    const spots: {
      id: ComponentCategory;
      label: string;
      posClass: string;
      color: string;
      active: boolean;
    }[] = [];

    if (engine) {
      spots.push({
        id: "Mesin & Pelumas",
        label: "Mesin",
        posClass: "top-[56%] left-[44%]",
        color: statusHex(engine.status),
        active: highlightedCategory === "Mesin & Pelumas",
      });
    }
    if (brake) {
      spots.push({
        id: "Pengereman & Ban",
        label: "Rem",
        posClass: "top-[68%] left-[72%]",
        color: statusHex(brake.status),
        active: highlightedCategory === "Pengereman & Ban",
      });
    }
    if (aki) {
      spots.push({
        id: "Kelistrikan",
        label: "Aki",
        posClass: "top-[38%] left-[64%]",
        color: statusHex(aki.status),
        active: highlightedCategory === "Kelistrikan",
      });
    }
    if (cvt) {
      spots.push({
        id: "CVT & Penggerak",
        label: "CVT",
        posClass: "top-[66%] left-[32%]",
        color: statusHex(cvt.status),
        active: highlightedCategory === "CVT & Penggerak",
      });
    }
    return spots;
  }, [evaluations, highlightedCategory]);

  const handleQuickAdd = (delta: number) => {
    const next = activeVehicle.currentOdometer + delta;
    setOdoInput(next);
    setOdoJumpWarning(null);
    onUpdateOdometer(next, `+${delta} km`);
  };

  const handleManualOdoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.max(0, Math.round(odoInput));
    if (
      parsed - activeVehicle.currentOdometer > 25000 &&
      odoJumpWarning !== parsed
    ) {
      setOdoJumpWarning(parsed);
      return;
    }
    onUpdateOdometer(parsed, "Manual");
    setOdoJumpWarning(null);
    setEditingOdo(false);
  };

  const openAdjustModal = (comp?: MaintenanceComponent) => {
    if (comp) {
      setEditingComp(comp);
      setFormName(comp.name);
      setFormCategory(comp.category);
      setFormIntervalKm(comp.intervalKm);
      setFormIntervalMonths(String(comp.intervalMonths));
      setFormLastKm(comp.lastServiceKm);
      setFormLastDate(comp.lastServiceDate);
      setFormCost(comp.estimatedCost);
    } else {
      setEditingComp(null);
      setFormName("");
      setFormCategory("Mesin & Pelumas");
      setFormIntervalKm(4000);
      setFormIntervalMonths("4");
      setFormLastKm(activeVehicle.currentOdometer);
      setFormLastDate(getTodayISO());
      setFormCost(50000);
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
      intervalKm: Math.max(100, Math.round(formIntervalKm || 2500)),
      intervalMonths: Math.max(1, Math.round(Number(formIntervalMonths) || 2)),
      lastServiceKm: Math.max(0, Math.round(formLastKm || 0)),
      lastServiceDate: formLastDate || getTodayISO(),
      estimatedCost: Math.max(0, Math.round(formCost || 0)),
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
    <div className="space-y-4">
      {/* 1. Hero Split Card */}
      <section className="overflow-hidden rounded-2xl border border-border-studio bg-bg-card">
        <div className="grid grid-cols-1 divide-y divide-border-studio md:grid-cols-12 md:divide-x md:divide-y-0">
          {/* Left: 3/4 Scooter Illustration + Matching Helmet */}
          <div
            className="flex flex-col justify-between p-5 sm:p-6 md:col-span-7"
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

            <div className="relative mx-auto my-2 flex w-full max-w-md items-center justify-center">
              <BikeStage
                vehicleName={activeVehicle.name}
                vehicleClass={activeVehicle.vehicleClass}
                paintColor={activeVehicle.paintColor}
                photoDataUrl={photoDataUrl}
                onOpenPhotoModal={onOpenPhotoModal}
                className="max-h-[280px] w-full"
              />
              {heroHotspots.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() =>
                    setHighlightedCategory((prev) =>
                      prev === spot.id ? null : spot.id
                    )
                  }
                  title={spot.label}
                  aria-label={`Sorot ${spot.label}`}
                  className={`absolute ${spot.posClass} -translate-x-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white shadow-sm transition-transform hover:scale-125`}
                  style={{ backgroundColor: spot.color }}
                >
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-45"
                    style={{ backgroundColor: spot.color }}
                  />
                </button>
              ))}
            </div>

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
            ) : null}
          </div>

          {/* Right: Health & Odometer Cockpit */}
          <div className="flex flex-col justify-between divide-y divide-border-studio md:col-span-5">
            {/* Top: Compact Radial Health Gauge */}
            <div className="flex flex-col items-center justify-center px-5 py-5">
              <RadialHealthGauge summary={resolvedHealthSummary} />
            </div>

            {/* Bottom: Digital Odometer + Quick Pills + Paint Match */}
            <div className="flex flex-col items-center justify-center gap-2.5 px-5 py-5 text-center">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                ODOMETER SAAT INI
              </div>

              {editingOdo ? (
                <div className="w-full space-y-2">
                  <form
                    onSubmit={handleManualOdoSubmit}
                    className="flex items-start justify-center gap-2"
                  >
                    <div className="w-36">
                      <FormattedNumberInput
                        value={odoInput}
                        onChange={(val) => {
                          setOdoInput(val);
                          setOdoJumpWarning(null);
                        }}
                        unitType="km"
                        showReadableHint
                        autoFocus
                        className="w-full rounded-lg border border-accent bg-bg-main px-2.5 py-1 text-center text-xl font-bold text-text-primary outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="mt-1 rounded-lg bg-accent p-1.5 text-white hover:bg-accent-hover"
                      aria-label="Simpan odometer"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingOdo(false);
                        setOdoJumpWarning(null);
                      }}
                      className="mt-1 rounded-lg border border-border-studio p-1.5 text-text-muted"
                      aria-label="Batal"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </form>
                  {odoJumpWarning !== null && (
                    <div className="rounded-lg border border-[#D97706]/40 bg-[#D97706]/10 px-2.5 py-1.5 text-center text-[11px] font-medium text-[#B45309] dark:text-[#FBBF24]">
                      Odometer naik{" "}
                      {formatNumber(
                        odoJumpWarning - activeVehicle.currentOdometer
                      )}{" "}
                      km — pastikan jumlah nol sudah benar. Tekan centang lagi
                      untuk simpan.
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOdoInput(activeVehicle.currentOdometer);
                    setOdoJumpWarning(null);
                    setEditingOdo(true);
                  }}
                  title="Klik untuk ubah odometer"
                  className="num-mono text-2xl font-bold tracking-tight text-text-primary hover:text-accent sm:text-3xl"
                >
                  {formatNumber(activeVehicle.currentOdometer)}{" "}
                  <span className="text-sm font-semibold text-text-muted">
                    km
                  </span>
                </button>
              )}

              {/* 3 Quick Pills */}
              <div className="flex items-center justify-center gap-2">
                {[10, 25, 50].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleQuickAdd(d)}
                    className="num-mono h-10 rounded-full bg-bg-secondary px-4 text-xs font-bold text-text-primary transition-colors hover:bg-accent hover:text-white"
                  >
                    +{d}
                  </button>
                ))}
              </div>

              {isAdaptiveFuelDailyKm && dailyKm !== undefined && (
                <div className="num-mono text-center text-[11px] font-medium text-[#0F766E]">
                  Ritme: ~{formatNumber(dailyKm, 0)} km/hari dari catatan BBM
                </div>
              )}

              {/* 6 Paint Match Dots */}
              <div
                className="flex items-center justify-center gap-2 pt-0.5"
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

              {/* Compact STNK Tax Row */}
              <div className="mt-1 flex w-full flex-wrap items-center justify-center gap-1.5 border-t border-border-studio pt-2.5">
                {!stnkStatus ? (
                  <button
                    type="button"
                    onClick={onOpenEditVehicle}
                    className="inline-flex items-center gap-1 rounded-full border border-border-studio bg-bg-main px-3 py-1 text-[11px] font-semibold text-text-secondary transition-colors hover:border-accent hover:text-accent"
                  >
                    <Plus className="h-3 w-3" />
                    Atur Pajak STNK
                  </button>
                ) : (
                  <>
                    <span
                      className={`num-mono inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${stnkStatus.badgeClass}`}
                    >
                      {stnkStatus.badgeLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => downloadStnkReminderIcs(activeVehicle)}
                      className="inline-flex items-center gap-1 rounded-full border border-border-studio bg-bg-main px-2.5 py-0.5 text-[11px] font-semibold text-text-primary transition-colors hover:border-accent hover:text-accent"
                      title="Unduh pengingat kalender (.ics)"
                    >
                      <CalendarPlus className="h-3 w-3 text-accent" />
                      <span>Kalender (.ics)</span>
                    </button>
                    {stnkStatus.showRenew && (
                      <button
                        type="button"
                        onClick={onRenewStnk}
                        className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-accent-hover"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Perpanjang +1 Thn</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Conditional Critical Brake Alert Strip */}
      {criticalBrakes.length > 0 && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl bg-[#E11D48] px-5 py-2.5 text-white"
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

      {/* 2a. Neutral Unrecorded Brake Alert Strip */}
      {unrecordedBrakes.length > 0 && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-border-studio bg-bg-secondary px-5 py-2.5 text-text-primary"
        >
          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <ShieldAlert className="h-4 w-4 shrink-0 text-text-secondary" />
            <span>
              Kampas rem belum dicatat, periksa kondisinya secara fisik.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onQuickService(unrecordedBrakes[0].component.id)}
            className="shrink-0 rounded-full border border-border-studio bg-bg-card px-3.5 py-1 text-xs font-bold text-text-primary hover:border-accent"
          >
            Catat Ganti
          </button>
        </div>
      )}

      {/* 2b. Nearest Service Reminder Strip (when Segera Ganti / Terlewat exists) */}
      {(() => {
        const nearestDue = sortedEval.find(
          (ev) => ev.status === "Terlewat" || ev.status === "Segera Ganti"
        );
        if (!nearestDue) return null;
        const isOverdue = nearestDue.status === "Terlewat";
        return (
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs ${
              isOverdue
                ? "border-[#E11D48]/30 bg-[#E11D48]/8 text-text-primary"
                : "border-[#D97706]/30 bg-[#D97706]/8 text-text-primary"
            }`}
          >
            <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
              <Bell
                className={`mt-0.5 h-4 w-4 shrink-0 sm:mt-0 ${
                  isOverdue ? "text-[#E11D48]" : "text-[#D97706]"
                }`}
              />
              <span className="leading-snug">
                <strong className="font-bold">Pengingat Servis:</strong>{" "}
                <strong className="font-semibold">
                  {nearestDue.component.name}
                </strong>{" "}
                {isOverdue ? (
                  <>
                    sudah jatuh tempo ({nearestDue.triggerLabel} · Target{" "}
                    <span className="num-mono font-semibold">
                      {nearestDue.dueDateFormatted}
                    </span>
                    )
                  </>
                ) : (
                  <>
                    harus diganti dalam{" "}
                    <span className="num-mono font-semibold">
                      {formatNumber(Math.max(0, nearestDue.kmRemaining))} km
                    </span>{" "}
                    atau{" "}
                    <span className="num-mono font-semibold">
                      {formatNumber(Math.max(0, nearestDue.daysRemaining))} hari
                    </span>{" "}
                    (Perkiraan{" "}
                    <span className="num-mono font-semibold">
                      {nearestDue.dueDateFormatted}
                    </span>
                    )
                  </>
                )}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadServiceReminderIcs(activeVehicle, evaluations)
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-border-studio bg-bg-card px-3 py-1.5 text-[11px] font-semibold text-text-primary transition-colors hover:border-accent hover:text-accent"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>Simpan ke Kalender (.ics)</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickService(nearestDue.component.id)}
                className="rounded-full bg-accent px-3.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                Catat Ganti
              </button>
            </div>
          </div>
        );
      })()}

      {/* 3. Bento Grid Component Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {visibleEval.map((ev) => {
          const c = ev.component;
          const isUnrecorded = ev.status === "Belum dicatat";
          const kmHeadline = isUnrecorded
            ? "Belum dicatat"
            : ev.kmRemaining <= 0
              ? `Terlewat ${formatNumber(Math.abs(ev.kmRemaining))} km`
              : `${formatNumber(ev.kmRemaining)} km lagi`;
          const daySubline = isUnrecorded
            ? "Belum ada riwayat ganti"
            : ev.isDateUnset
              ? "Waktu belum diatur"
              : ev.daysRemaining <= 0
                ? `terlewat ${formatNumber(Math.abs(ev.daysRemaining))} hari`
                : `atau ${formatNumber(ev.daysRemaining)} hari lagi`;

          return (
            <div
              key={c.id}
              className="group flex flex-col justify-between gap-3 rounded-2xl border border-border-studio bg-bg-card p-5"
            >
              {/* Baris 1: Ikon + Nama + Catat Ganti */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <CategoryIcon category={c.category} />
                  <h3 className="truncate text-sm font-bold text-text-primary">
                    {shortPartName(c.name)}
                  </h3>
                </div>

                <div className="flex shrink-0 items-center gap-1">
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

              {/* Baris 2: Pengingat Utama (Sisa KM & Hari + Badge Status) */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="num-mono text-lg font-extrabold tracking-tight text-text-primary">
                    {kmHeadline}
                  </div>
                  <div className="num-mono text-[11px] font-medium text-text-secondary">
                    {daySubline}
                  </div>
                </div>
                <StatusBadge status={ev.status} />
              </div>

              {/* Baris 3: Bilah Progres */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-bg-secondary">
                <div
                  className={`h-full rounded-full ${getStatusBarColor(
                    ev.status
                  )}`}
                  style={{
                    width: isUnrecorded
                      ? "100%"
                      : `${Math.max(5, ev.remainingPct)}%`,
                  }}
                />
              </div>

              {/* Baris 4: Catatan Waktu 2 Baris (Anti-Potong) */}
              <div className="num-mono space-y-0.5 border-t border-border-studio pt-2.5 text-[11px] leading-snug text-[#71717A]">
                {isUnrecorded ? (
                  <>
                    <div>
                      Interval: {formatNumber(c.intervalKm)} km /{" "}
                      {c.intervalMonths} bln
                    </div>
                    <div>Catat ganti untuk mulai pantau</div>
                  </>
                ) : ev.isDateUnset ? (
                  <>
                    <div>
                      Diganti {formatNumber(c.lastServiceKm)} km · Waktu belum diatur
                    </div>
                    <div>Perkiraan ganti {ev.dueDateFormatted}</div>
                  </>
                ) : (
                  <>
                    <div>
                      Diganti {ev.daysSinceReplacedLabel} ({ev.lastReplacedFormatted})
                    </div>
                    <div>Target ganti {ev.dueDateFormatted}</div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Compact Footer Controls for Bento Grid */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setAllPartsModalOpen(true)}
          className="rounded-full border border-border-studio bg-bg-card px-4 py-1.5 text-xs font-semibold text-text-secondary hover:border-accent hover:text-text-primary"
        >
          Semua Sparepart ({sortedEval.length})
        </button>
        <button
          type="button"
          onClick={() => openAdjustModal()}
          className="inline-flex items-center gap-1 rounded-full border border-border-studio bg-bg-card px-4 py-1.5 text-xs font-semibold text-accent hover:border-accent"
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah Sparepart Kustom
        </button>
      </div>

      {/* All Spareparts Drawer / Modal */}
      {allPartsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border border-border-studio bg-bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
              <h3 className="text-sm font-bold text-text-primary">
                Semua Sparepart ({sortedEval.length})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAllPartsModalOpen(false);
                    openAdjustModal();
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Kustom
                </button>
                <button
                  type="button"
                  onClick={() => setAllPartsModalOpen(false)}
                  className="rounded-lg p-1 text-text-muted hover:bg-bg-secondary"
                  aria-label="Tutup daftar sparepart"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-border-studio px-5 py-3">
              {[
                "Semua",
                "Perlu Servis",
                "Pelumas",
                "Penggerak",
                "Mesin & Intake",
                "Rem & Kaki-Kaki",
                "Kelistrikan",
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDrawerFilter(cat)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                    drawerFilter === cat
                      ? "border-accent bg-accent text-white"
                      : "border-border-studio bg-bg-main text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2">
              {drawerEval.map((ev) => {
                const c = ev.component;
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border-studio bg-bg-main p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CategoryIcon category={c.category} />
                        <span className="text-xs font-bold text-text-primary">
                          {c.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAllPartsModalOpen(false);
                            openAdjustModal(c);
                          }}
                          className="rounded p-1 text-text-muted hover:text-text-primary"
                          aria-label={`Atur ${c.name}`}
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteComponent(c.id)}
                          className="rounded p-1 text-text-muted hover:text-[#E11D48]"
                          aria-label={`Hapus ${c.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingDrawerId === c.id) {
                              setEditingDrawerId(null);
                            } else {
                              setEditingDrawerId(c.id);
                              setDrawerIntervalKm(c.intervalKm);
                              setDrawerIntervalMonths(String(c.intervalMonths));
                            }
                          }}
                          className="rounded-lg border border-border-studio bg-bg-card px-2 py-1 text-[11px] font-semibold text-text-secondary hover:border-accent hover:text-accent"
                        >
                          Ubah Jadwal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAllPartsModalOpen(false);
                            onQuickService(c.id);
                          }}
                          className="rounded-lg bg-accent px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-accent-hover"
                        >
                          Catat Ganti
                        </button>
                      </div>
                    </div>

                    {editingDrawerId === c.id && (
                      <div className="flex flex-wrap items-end gap-2 border-t border-border-studio pt-2.5 text-xs">
                        <div className="w-28">
                          <label className="mb-0.5 block text-[10px] text-text-muted">
                            Interval (km)
                          </label>
                          <FormattedNumberInput
                            value={drawerIntervalKm}
                            onChange={setDrawerIntervalKm}
                            unitType="km"
                            className="w-full rounded border border-border-studio bg-bg-card px-2 py-1 text-xs text-text-primary outline-none focus:border-accent"
                          />
                        </div>
                        <div className="w-20">
                          <label className="mb-0.5 block text-[10px] text-text-muted">
                            Bulan
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={120}
                            value={drawerIntervalMonths}
                            onChange={(e) =>
                              setDrawerIntervalMonths(e.target.value)
                            }
                            className="num-mono w-full rounded border border-border-studio bg-bg-card px-2 py-1 text-xs text-text-primary outline-none focus:border-accent"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateComponentInterval(
                              c.id,
                              Math.max(100, Math.round(drawerIntervalKm || c.intervalKm)),
                              Math.max(
                                1,
                                Math.round(
                                  Number(drawerIntervalMonths) || c.intervalMonths
                                )
                              )
                            );
                            setEditingDrawerId(null);
                          }}
                          className="rounded bg-accent px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-accent-hover"
                        >
                          Simpan Jadwal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const defKm = c.defaultIntervalKm ?? c.intervalKm;
                            const defMo =
                              c.defaultIntervalMonths ?? c.intervalMonths;
                            onUpdateComponentInterval(c.id, defKm, defMo);
                            setEditingDrawerId(null);
                          }}
                          className="rounded border border-border-studio px-2 py-1 text-[11px] font-semibold text-text-secondary hover:text-text-primary"
                        >
                          Reset Standar
                        </button>
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-2 text-xs">
                      <div>
                        <span className="num-mono font-bold text-text-primary">
                          {ev.status === "Belum dicatat"
                            ? "Belum dicatat"
                            : ev.kmRemaining <= 0
                              ? `Terlewat ${formatNumber(Math.abs(ev.kmRemaining))} km`
                              : `${formatNumber(ev.kmRemaining)} km lagi`}
                        </span>
                        <span className="num-mono ml-1.5 text-[11px] text-text-secondary">
                          {ev.status === "Belum dicatat"
                            ? "(belum ada riwayat)"
                            : ev.isDateUnset
                              ? "(Waktu belum diatur)"
                              : ev.daysRemaining <= 0
                                ? `(terlewat ${formatNumber(Math.abs(ev.daysRemaining))} hari)`
                                : `(atau ${formatNumber(ev.daysRemaining)} hari lagi)`}
                        </span>
                      </div>
                      <StatusBadge status={ev.status} />
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-bg-secondary">
                      <div
                        className={`h-full rounded-full ${getStatusBarColor(
                          ev.status
                        )}`}
                        style={{
                          width:
                            ev.status === "Belum dicatat"
                              ? "100%"
                              : `${Math.max(5, ev.remainingPct)}%`,
                        }}
                      />
                    </div>

                    <div className="num-mono space-y-0.5 border-t border-border-studio pt-2 text-[11px] leading-snug text-[#71717A]">
                      {ev.status === "Belum dicatat" ? (
                        <>
                          <div>
                            Interval: {formatNumber(c.intervalKm)} km /{" "}
                            {c.intervalMonths} bln
                          </div>
                          <div>Catat ganti untuk mulai pantau</div>
                        </>
                      ) : ev.isDateUnset ? (
                        <>
                          <div>
                            Diganti {formatNumber(c.lastServiceKm)} km · Waktu belum diatur
                          </div>
                          <div>Perkiraan ganti {ev.dueDateFormatted}</div>
                        </>
                      ) : (
                        <>
                          <div>
                            Diganti {ev.daysSinceReplacedLabel} ({ev.lastReplacedFormatted})
                          </div>
                          <div>Target ganti {ev.dueDateFormatted}</div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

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
                  <FormattedNumberInput
                    value={formIntervalKm}
                    onChange={setFormIntervalKm}
                    unitType="km"
                    showReadableHint
                    required
                    className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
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
                  <FormattedNumberInput
                    value={formLastKm}
                    onChange={setFormLastKm}
                    unitType="km"
                    showReadableHint
                    required
                    className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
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
                <FormattedNumberInput
                  value={formCost}
                  onChange={setFormCost}
                  unitType="rp"
                  showReadableHint
                  className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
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
