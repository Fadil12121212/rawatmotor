"use client";

import { useState } from "react";
import {
  ClipboardCheck,
  Gauge,
  Pencil,
  Plus,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { COMPONENT_CATEGORIES, getPaintSwatch } from "@/lib/presets";
import {
  createUniqueId,
  formatDateID,
  formatNumber,
  formatRupiah,
  getCriticalBrakeAlerts,
  getTodayISO,
} from "@/lib/calculations";
import {
  ComponentCategory,
  ComponentEvaluation,
  MaintenanceComponent,
  Vehicle,
} from "@/types/rawatmotor";
import {
  StatusBadge,
  getStatusBarColor,
  getStatusTextColor,
} from "@/components/StatusBadge";

type WidgetSize = "kecil" | "sedang" | "besar";

interface GarageDashboardProps {
  vehicles: Vehicle[];
  activeVehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  healthScore: number;
  dailyKm: number;
  isDynamicDailyKm: boolean;
  onSelectVehicle: (id: string) => void;
  onAddVehicle: () => void;
  onEditVehicle: () => void;
  onUpdateOdometer: (newOdometer: number, note?: string) => void;
  onQuickService: (componentId: string) => void;
  onOpenWorkshopHandoff: () => void;
  onAddComponent: (comp: MaintenanceComponent) => void;
  onUpdateComponent: (comp: MaintenanceComponent) => void;
  onDeleteComponent: (componentId: string) => void;
}

export function GarageDashboard({
  vehicles,
  activeVehicle,
  evaluations,
  healthScore,
  dailyKm,
  isDynamicDailyKm,
  onSelectVehicle,
  onAddVehicle,
  onEditVehicle,
  onUpdateOdometer,
  onQuickService,
  onOpenWorkshopHandoff,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
}: GarageDashboardProps) {
  const [odoInput, setOdoInput] = useState(
    String(activeVehicle.currentOdometer)
  );
  const [pendingRollback, setPendingRollback] = useState<number | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [widgetSize, setWidgetSize] = useState<WidgetSize>("sedang");
  const [showAllParts, setShowAllParts] = useState(false);

  // Adjust Lifespan / Add Custom modal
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
  const sortedEval = [...evaluations].sort((a, b) => b.maxRatio - a.maxRatio);
  const displayedEval = showAllParts ? sortedEval : sortedEval.slice(0, 6);
  const top4ForWidget = sortedEval.slice(0, 4);

  const verdict =
    healthScore >= 75
      ? {
          label: "Siap Jalan",
          badgeClass:
            "border-[#059669]/30 bg-[#059669]/10 text-[#059669] dark:text-[#34D399]",
        }
      : healthScore >= 45
      ? {
          label: "Periksa Segera",
          badgeClass:
            "border-[#D97706]/30 bg-[#D97706]/10 text-[#B45309] dark:text-[#FBBF24]",
        }
      : {
          label: "Perlu Servis",
          badgeClass:
            "border-[#E11D48]/30 bg-[#E11D48]/10 text-[#E11D48] dark:text-[#FB7185]",
        };

  const handleQuickAdd = (delta: number) => {
    const next = activeVehicle.currentOdometer + delta;
    setOdoInput(String(next));
    setPendingRollback(null);
    onUpdateOdometer(next, `Tambah cepat +${delta} km`);
    setFeedbackMsg(`Odometer diperbarui ke ${formatNumber(next)} km.`);
    setTimeout(() => setFeedbackMsg(null), 2500);
  };

  const handleManualOdo = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.max(0, Math.round(Number(odoInput)));
    if (Number.isNaN(parsed)) return;

    if (parsed < activeVehicle.currentOdometer && pendingRollback !== parsed) {
      setPendingRollback(parsed);
      return;
    }

    setPendingRollback(null);
    onUpdateOdometer(parsed, "Pembaruan odometer manual");
    setFeedbackMsg(`Odometer diperbarui ke ${formatNumber(parsed)} km.`);
    setTimeout(() => setFeedbackMsg(null), 2500);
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
    <section id="garasi-saya" className="space-y-4">
      {/* Safety-First Brake Alert */}
      {criticalBrakes.length > 0 && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl bg-[#E11D48] px-5 py-3.5 text-white sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="text-sm font-bold">
                Peringatan Keselamatan Pengereman (&le; 20% sisa)
              </div>
              <p className="mt-0.5 text-xs text-white/90">
                {criticalBrakes
                  .map((b) => `${b.component.name} (${b.remainingPct}%)`)
                  .join(", ")}{" "}
                membutuhkan pemeriksaan segera.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onQuickService(criticalBrakes[0].component.id)}
            className="shrink-0 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#E11D48] hover:bg-white/90"
          >
            Catat Ganti Rem
          </button>
        </div>
      )}

      {/* 2-Column Split Garage Dashboard */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN: Vehicle Card + 3-Size Widget Preview */}
        <div className="space-y-4 lg:col-span-5">
          {/* Paint-Matched Vehicle Card */}
          <div className="overflow-hidden rounded-2xl border border-border-studio bg-bg-card">
            <div
              className="h-2 w-full"
              style={{ backgroundColor: paint.hex }}
            />
            <div className="p-5">
              {/* Switcher row */}
              <div className="flex items-center justify-between gap-2">
                <select
                  value={activeVehicle.id}
                  onChange={(e) => onSelectVehicle(e.target.value)}
                  aria-label="Pilih motor aktif"
                  className="min-w-0 flex-1 rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs font-semibold text-text-primary outline-none focus:border-accent"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={onEditVehicle}
                  className="rounded-lg border border-border-studio p-1.5 text-text-secondary hover:bg-bg-secondary"
                  title="Edit motor"
                  aria-label="Edit motor"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onAddVehicle}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs font-semibold text-accent hover:border-accent"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Motor
                </button>
              </div>

              {/* Identity + Verdict */}
              <div className="mt-4 flex items-start justify-between gap-2">
                <div>
                  <h2 className="editorial-heading text-lg font-extrabold text-text-primary">
                    {activeVehicle.name}
                  </h2>
                  <p className="num-mono text-xs text-text-muted">
                    {activeVehicle.plateNumber} · {activeVehicle.year} ·{" "}
                    {formatNumber(dailyKm, 1)} km/hr{" "}
                    {isDynamicDailyKm ? "" : "(est.)"}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-bold ${verdict.badgeClass}`}
                >
                  {verdict.label} · {healthScore}%
                </span>
              </div>

              {/* Digital Odometer + Quick Add */}
              <div className="mt-4 rounded-xl border border-border-studio bg-bg-main p-3.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                    <Gauge className="h-3.5 w-3.5 text-accent" />
                    Odometer Digital
                  </span>
                  <button
                    type="button"
                    onClick={onOpenWorkshopHandoff}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-accent hover:underline"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    Mode Bengkel
                  </button>
                </div>

                <div className="mt-1 flex items-baseline gap-2">
                  <span className="num-mono text-3xl font-extrabold text-text-primary">
                    {formatNumber(activeVehicle.currentOdometer)}
                  </span>
                  <span className="text-xs font-semibold text-text-secondary">
                    km
                  </span>
                </div>

                <div className="mt-3 flex gap-2">
                  {[10, 25, 50].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleQuickAdd(d)}
                      className="num-mono flex-1 rounded-lg border border-border-studio bg-bg-card py-1.5 text-xs font-semibold text-text-primary hover:border-accent hover:text-accent"
                    >
                      +{d} km
                    </button>
                  ))}
                </div>

                <form onSubmit={handleManualOdo} className="mt-2.5 flex gap-2">
                  <input
                    type="number"
                    value={odoInput}
                    onChange={(e) => {
                      setOdoInput(e.target.value);
                      setPendingRollback(null);
                    }}
                    min={0}
                    aria-label="Input odometer manual"
                    className="num-mono min-w-0 flex-1 rounded-lg border border-border-studio bg-bg-card px-2.5 py-1.5 text-xs font-semibold text-text-primary outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
                  >
                    Update
                  </button>
                </form>

                {pendingRollback !== null && (
                  <p className="mt-2 text-[11px] text-[#D97706]">
                    Klik Update lagi untuk konfirmasi koreksi mundur ke{" "}
                    {formatNumber(pendingRollback)} km.
                  </p>
                )}
                {feedbackMsg && (
                  <p className="mt-2 text-[11px] font-medium text-[#059669]">
                    {feedbackMsg}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 3-Size Widget Preview (Kecil · Sedang · Besar) */}
          <div className="rounded-2xl border border-border-studio bg-bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">
                Pratinjau Widget Kondisi
              </span>
              <div className="flex rounded-lg border border-border-studio bg-bg-main p-0.5">
                {(["kecil", "sedang", "besar"] as WidgetSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setWidgetSize(sz)}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize transition-colors ${
                      widgetSize === sz
                        ? "bg-accent text-white"
                        : "text-text-muted hover:text-text-primary"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {widgetSize === "kecil" && (
              <div className="flex items-center justify-between rounded-xl border border-border-studio bg-bg-main p-3.5">
                <div>
                  <div className="text-[11px] font-medium text-text-muted">
                    {activeVehicle.name}
                  </div>
                  <div className="num-mono text-2xl font-extrabold text-text-primary">
                    {healthScore}%
                  </div>
                  <div className="text-xs font-semibold text-accent">
                    {verdict.label}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-text-muted">Terdekat</div>
                  <div className="text-xs font-bold text-text-primary">
                    {sortedEval[0]?.component.name ?? "—"}
                  </div>
                  <div
                    className={`num-mono text-[11px] font-semibold ${
                      sortedEval[0]
                        ? getStatusTextColor(sortedEval[0].status)
                        : ""
                    }`}
                  >
                    {sortedEval[0]?.triggerLabel ?? ""}
                  </div>
                </div>
              </div>
            )}

            {widgetSize === "sedang" && (
              <div className="space-y-2.5 rounded-xl border border-border-studio bg-bg-main p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-text-primary">
                    {verdict.label} ({healthScore}%)
                  </span>
                  <span className="num-mono text-text-muted">
                    {formatNumber(activeVehicle.currentOdometer)} km
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {top4ForWidget.map((ev) => (
                    <div
                      key={ev.component.id}
                      className="rounded-lg border border-border-studio bg-bg-card p-2 text-center"
                    >
                      <div className="truncate text-[10px] font-semibold text-text-secondary">
                        {ev.component.name.split(" ")[0]}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-bg-secondary">
                        <div
                          className={`h-full ${getStatusBarColor(ev.status)}`}
                          style={{ width: `${Math.max(8, ev.remainingPct)}%` }}
                        />
                      </div>
                      <div className="num-mono mt-1 text-[10px] font-bold text-text-primary">
                        {ev.remainingPct}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {widgetSize === "besar" && (
              <div className="space-y-2 rounded-xl border border-border-studio bg-bg-main p-3.5">
                <div className="flex items-center justify-between border-b border-border-studio pb-2 text-xs">
                  <span className="font-bold text-text-primary">
                    {activeVehicle.name} · {verdict.label}
                  </span>
                  <span className="num-mono font-bold text-accent">
                    {healthScore}%
                  </span>
                </div>
                {top4ForWidget.map((ev) => (
                  <div
                    key={ev.component.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate font-medium text-text-primary">
                      {ev.component.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-bg-secondary">
                        <div
                          className={`h-full ${getStatusBarColor(ev.status)}`}
                          style={{ width: `${Math.max(8, ev.remainingPct)}%` }}
                        />
                      </div>
                      <span className="num-mono w-8 text-right text-[11px] font-bold text-text-primary">
                        {ev.remainingPct}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Urgent-First Component List */}
        <div className="rounded-2xl border border-border-studio bg-bg-card p-5 lg:col-span-7">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-text-primary">
                Daftar Komponen (Urut Paling Mendesak)
              </h2>
              <p className="text-xs text-text-muted">
                Dual-Trigger: dihitung dari selisih km &amp; bulan sejak servis
                terakhir.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAdjustModal()}
              className="inline-flex items-center gap-1 rounded-lg border border-border-studio bg-bg-main px-3 py-1.5 text-xs font-semibold text-text-primary hover:bg-bg-secondary"
            >
              <Plus className="h-3.5 w-3.5 text-accent" />
              Komponen Kustom
            </button>
          </div>

          <div className="space-y-2.5">
            {displayedEval.map((ev) => {
              const c = ev.component;
              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-border-studio bg-bg-main p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-text-primary">
                          {c.name}
                        </span>
                        <StatusBadge status={ev.status} />
                      </div>
                      <p className="mt-0.5 text-[11px] text-text-secondary">
                        <span className={getStatusTextColor(ev.status)}>
                          {ev.triggerLabel}
                        </span>{" "}
                        · Est. jatuh tempo{" "}
                        <span className="num-mono font-medium">
                          {formatDateID(ev.nextServiceDate)}
                        </span>{" "}
                        · Est. {formatRupiah(c.estimatedCost)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openAdjustModal(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border-studio bg-bg-card px-2 py-1 text-[11px] font-medium text-text-secondary hover:text-text-primary"
                        title="Atur Umur Pakai"
                      >
                        <SlidersHorizontal className="h-3 w-3" />
                        Atur
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteComponent(c.id)}
                        className="rounded-lg border border-border-studio bg-bg-card p-1 text-text-muted hover:text-[#E11D48]"
                        aria-label={`Hapus ${c.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickService(c.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-accent-hover"
                      >
                        <Wrench className="h-3 w-3" />
                        Catat Ganti
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-bg-secondary">
                      <div
                        className={`h-full rounded-full ${getStatusBarColor(
                          ev.status
                        )}`}
                        style={{ width: `${Math.max(4, ev.remainingPct)}%` }}
                      />
                    </div>
                    <span className="num-mono w-10 text-right text-xs font-bold text-text-primary">
                      {ev.remainingPct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {sortedEval.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllParts((prev) => !prev)}
              className="mt-3 w-full rounded-lg border border-border-studio bg-bg-main py-2 text-xs font-semibold text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
            >
              {showAllParts
                ? "Tampilkan 6 Komponen Teratas"
                : `Lihat Semua ${sortedEval.length} Komponen`}
            </button>
          )}
        </div>
      </div>

      {/* Adjust Lifespan / Custom Component Modal */}
      {lifespanModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-border-studio bg-bg-card shadow-lg">
            <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
              <h3 className="text-sm font-bold text-text-primary">
                {editingComp
                  ? `Atur Umur Pakai: ${editingComp.name}`
                  : "Tambah Komponen Kustom"}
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
    </section>
  );
}
