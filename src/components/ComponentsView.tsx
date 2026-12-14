"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, Wrench, X } from "lucide-react";
import { COMPONENT_CATEGORIES } from "@/lib/presets";
import {
  formatDateID,
  formatNumber,
  formatRupiah,
  getTodayISO,
} from "@/lib/calculations";
import {
  ComponentCategory,
  ComponentEvaluation,
  MaintenanceComponent,
} from "@/types/rawatmotor";
import {
  StatusBadge,
  getStatusBarColor,
  getStatusTextColor,
} from "@/components/StatusBadge";

interface ComponentsViewProps {
  evaluations: ComponentEvaluation[];
  currentOdometer: number;
  onQuickService: (componentId: string) => void;
  onOpenMultiService: () => void;
  onAddComponent: (component: MaintenanceComponent) => void;
  onUpdateComponent: (component: MaintenanceComponent) => void;
  onDeleteComponent: (componentId: string) => void;
}

type StatusFilter = "Semua" | "Perlu Perhatian" | "Aman";

export function ComponentsView({
  evaluations,
  currentOdometer,
  onQuickService,
  onOpenMultiService,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
}: ComponentsViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Semua");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingComp, setEditingComp] = useState<MaintenanceComponent | null>(
    null
  );

  // Add / Edit form state
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] =
    useState<ComponentCategory>("Mesin & Pelumas");
  const [formIntervalKm, setFormIntervalKm] = useState("4000");
  const [formIntervalMonths, setFormIntervalMonths] = useState("4");
  const [formCost, setFormCost] = useState("50000");
  const [formLastKm, setFormLastKm] = useState(String(currentOdometer));
  const [formLastDate, setFormLastDate] = useState(getTodayISO());

  const openAdd = () => {
    setEditingComp(null);
    setFormName("");
    setFormCategory("Mesin & Pelumas");
    setFormIntervalKm("4000");
    setFormIntervalMonths("4");
    setFormCost("50000");
    setFormLastKm(String(currentOdometer));
    setFormLastDate(getTodayISO());
    setShowAddModal(true);
  };

  const openEdit = (comp: MaintenanceComponent) => {
    setEditingComp(comp);
    setFormName(comp.name);
    setFormCategory(comp.category);
    setFormIntervalKm(String(comp.intervalKm));
    setFormIntervalMonths(String(comp.intervalMonths));
    setFormCost(String(comp.estimatedCost));
    setFormLastKm(String(comp.lastServiceKm));
    setFormLastDate(comp.lastServiceDate);
    setShowAddModal(true);
  };

  const handleSaveComponent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const payload: MaintenanceComponent = {
      id:
        editingComp?.id ??
        `custom-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
      name: formName.trim(),
      category: formCategory,
      intervalKm: Math.max(100, Math.round(Number(formIntervalKm) || 2500)),
      intervalMonths: Math.max(1, Math.round(Number(formIntervalMonths) || 2)),
      estimatedCost: Math.max(0, Math.round(Number(formCost) || 0)),
      lastServiceKm: Math.max(0, Math.round(Number(formLastKm) || 0)),
      lastServiceDate: formLastDate || getTodayISO(),
      isCustom: editingComp ? editingComp.isCustom : true,
    };

    if (editingComp) {
      onUpdateComponent(payload);
    } else {
      onAddComponent(payload);
    }
    setShowAddModal(false);
  };

  const filtered = [...evaluations]
    .filter((ev) => {
      if (statusFilter === "Perlu Perhatian") {
        return ev.status === "Segera Ganti" || ev.status === "Terlewat";
      }
      if (statusFilter === "Aman") {
        return ev.status === "Aman";
      }
      return true;
    })
    .filter((ev) =>
      categoryFilter === "Semua" ? true : ev.component.category === categoryFilter
    )
    .sort((a, b) => b.maxRatio - a.maxRatio);

  return (
    <div className="space-y-5">
      {/* Header & Actions */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-text-primary">
            Jadwal & Pelacak Komponen
          </h1>
          <p className="text-xs text-text-muted">
            Pemantauan dual-trigger (kilometer & bulan) sesuai standar pabrikan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-studio bg-bg-card px-3.5 py-2 text-xs font-semibold text-text-primary hover:bg-bg-secondary"
          >
            <Plus className="h-4 w-4" />
            Tambah Komponen Kustom
          </button>
          <button
            type="button"
            onClick={onOpenMultiService}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Wrench className="h-4 w-4" />
            Catat Servis Bengkel
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border-studio bg-bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["Semua", "Perlu Perhatian", "Aman"] as StatusFilter[]).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? "bg-accent text-white"
                    : "bg-bg-secondary text-text-secondary hover:text-text-primary"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter kategori komponen"
          className="rounded-lg border border-border-studio bg-bg-main px-3 py-1.5 text-xs font-medium text-text-primary outline-none focus:border-accent"
        >
          <option value="Semua">Semua Kategori</option>
          {COMPONENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Component Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border-studio bg-bg-card p-8 text-center text-sm text-text-muted">
          Tidak ada komponen yang cocok dengan filter ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((ev) => {
            const c = ev.component;
            return (
              <div
                key={c.id}
                className="flex flex-col justify-between rounded-xl border border-border-studio bg-bg-card p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-text-primary">
                          {c.name}
                        </h3>
                        {c.isCustom && (
                          <span className="rounded border border-border-studio bg-bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-text-muted">
                            Kustom
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {c.category} · Interval{" "}
                        <span className="num-mono">
                          {formatNumber(c.intervalKm)} km
                        </span>{" "}
                        /{" "}
                        <span className="num-mono">
                          {c.intervalMonths} bln
                        </span>
                      </p>
                    </div>
                    <StatusBadge status={ev.status} />
                  </div>

                  {/* Progress */}
                  <div className="mt-3.5">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span
                        className={`font-medium ${getStatusTextColor(
                          ev.status
                        )}`}
                      >
                        {ev.triggerLabel}
                      </span>
                      <span className="num-mono font-semibold text-text-primary">
                        {ev.remainingPct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-bg-secondary">
                      <div
                        className={`h-full rounded-full ${getStatusBarColor(
                          ev.status
                        )}`}
                        style={{ width: `${Math.max(4, ev.remainingPct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Metadata Grid */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-lg border border-border-studio bg-bg-main p-2.5 text-xs">
                    <div>
                      <span className="text-[11px] text-text-muted">
                        Servis Terakhir
                      </span>
                      <div className="num-mono font-medium text-text-primary">
                        {formatNumber(c.lastServiceKm)} km
                      </div>
                      <div className="text-[11px] text-text-secondary">
                        {formatDateID(c.lastServiceDate)}
                      </div>
                    </div>
                    <div>
                      <span className="text-[11px] text-text-muted">
                        Sisa & Estimasi Ganti
                      </span>
                      <div className="num-mono font-medium text-text-primary">
                        {ev.kmRemaining <= 0
                          ? `-${formatNumber(Math.abs(ev.kmRemaining))} km`
                          : `${formatNumber(ev.kmRemaining)} km`}{" "}
                        · {ev.daysRemaining} hr
                      </div>
                      <div className="text-[11px] text-text-secondary">
                        Est. {formatDateID(ev.nextServiceDate)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex items-center justify-between border-t border-border-studio pt-3">
                  <span className="num-mono text-xs font-semibold text-text-secondary">
                    Est. {formatRupiah(c.estimatedCost)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="rounded-lg border border-border-studio p-1.5 text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                      title="Edit interval & biaya"
                      aria-label={`Edit ${c.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteComponent(c.id)}
                      className="rounded-lg border border-border-studio p-1.5 text-text-secondary hover:border-[#E11D48]/40 hover:bg-[#E11D48]/10 hover:text-[#E11D48]"
                      title="Hapus komponen"
                      aria-label={`Hapus ${c.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickService(c.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      Catat Ganti
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Component Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border-studio bg-bg-card shadow-lg">
            <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
              <h2 className="text-base font-semibold text-text-primary">
                {editingComp
                  ? "Edit Komponen Perawatan"
                  : "Tambah Komponen Kustom"}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1.5 text-text-muted hover:bg-bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveComponent} className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Nama Komponen
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Lampu Utama LED / Bearing Roda"
                  className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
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
                  className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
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
                    Interval KM
                  </label>
                  <input
                    type="number"
                    value={formIntervalKm}
                    onChange={(e) => setFormIntervalKm(e.target.value)}
                    min={100}
                    className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-text-secondary">
                    Interval Bulan
                  </label>
                  <input
                    type="number"
                    value={formIntervalMonths}
                    onChange={(e) => setFormIntervalMonths(e.target.value)}
                    min={1}
                    className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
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
                    className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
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
                    className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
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
                  className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border-studio pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-border-studio px-4 py-2 text-xs font-medium text-text-secondary hover:bg-bg-secondary"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  {editingComp ? "Simpan Perubahan" : "Tambah Komponen"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
