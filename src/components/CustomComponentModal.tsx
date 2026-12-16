"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { COMPONENT_CATEGORIES } from "@/lib/presets";
import { createUniqueId, formatNumber, getTodayISO } from "@/lib/calculations";
import { FormattedNumberInput } from "@/components/FormattedNumberInput";
import type {
  ComponentCategory,
  MaintenanceComponent,
} from "@/types/rawatmotor";

interface CustomComponentModalProps {
  open: boolean;
  onClose: () => void;
  currentOdometer: number;
  editingComponent?: MaintenanceComponent | null;
  onSave: (component: MaintenanceComponent) => void;
}

export function CustomComponentModal({
  open,
  onClose,
  currentOdometer,
  editingComponent,
  onSave,
}: CustomComponentModalProps) {
  const isEditing = Boolean(editingComponent);

  const [name, setName] = useState(editingComponent?.name ?? "");
  const [category, setCategory] = useState<ComponentCategory>(
    editingComponent?.category ?? "Mesin & Pelumas"
  );
  const [intervalKm, setIntervalKm] = useState<number>(
    editingComponent?.intervalKm ?? 5000
  );
  const [intervalMonthsText, setIntervalMonthsText] = useState<string>(
    editingComponent
      ? editingComponent.intervalMonths > 0
        ? String(editingComponent.intervalMonths)
        : ""
      : "6"
  );
  const [lastKm, setLastKm] = useState<number>(
    editingComponent && editingComponent.hasServiceHistory !== false
      ? editingComponent.lastServiceKm
      : 0
  );
  const [hasTypedLastKm, setHasTypedLastKm] = useState<boolean>(
    Boolean(editingComponent && editingComponent.hasServiceHistory !== false)
  );
  const [lastDate, setLastDate] = useState<string>(
    editingComponent && editingComponent.hasServiceHistory !== false
      ? editingComponent.lastServiceDate
      : ""
  );
  const [estimatedCost, setEstimatedCost] = useState<number>(
    editingComponent?.estimatedCost ?? 50000
  );
  const [error, setError] = useState<string>("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Nama komponen wajib diisi.");
      return;
    }

    const parsedKm = intervalKm > 0 ? Math.round(intervalKm) : 0;
    const rawMonths = intervalMonthsText.trim();
    let parsedMonths = 0;
    if (rawMonths !== "") {
      const mVal = Number(rawMonths);
      if (!Number.isFinite(mVal) || mVal <= 0) {
        setError("Interval bulan harus berupa angka positif.");
        return;
      }
      parsedMonths = Math.round(mVal);
    }

    if (parsedKm <= 0 && parsedMonths <= 0) {
      setError("Isi minimal salah satu: Interval KM atau Interval Bulan.");
      return;
    }

    const kmProvided = hasTypedLastKm && lastKm >= 0;
    const dateProvided = lastDate.trim() !== "";

    if (kmProvided && lastKm > currentOdometer) {
      setError(
        `KM terakhir ganti (${formatNumber(lastKm)} km) tidak boleh lebih besar dari odometer saat ini (${formatNumber(currentOdometer)} km).`
      );
      return;
    }

    let finalHasHistory = false;
    let finalLastKm = 0;
    let finalLastDate = "";

    if (kmProvided || dateProvided) {
      finalHasHistory = true;
      finalLastKm = kmProvided
        ? Math.min(currentOdometer, Math.max(0, Math.round(lastKm)))
        : currentOdometer;
      finalLastDate = dateProvided ? lastDate.trim() : getTodayISO();
    }

    setError("");
    const comp: MaintenanceComponent = {
      id: editingComponent?.id ?? createUniqueId("custom"),
      name: trimmedName,
      category,
      intervalKm: parsedKm,
      intervalMonths: parsedMonths,
      defaultIntervalKm: editingComponent?.defaultIntervalKm,
      defaultIntervalMonths: editingComponent?.defaultIntervalMonths,
      lastServiceKm: finalLastKm,
      lastServiceDate: finalLastDate,
      hasServiceHistory: finalHasHistory,
      estimatedCost: Math.max(0, Math.round(estimatedCost || 0)),
      isCustom: editingComponent ? editingComponent.isCustom : true,
    };

    onSave(comp);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "Edit komponen" : "Tambah komponen kustom"}
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border-studio bg-bg-card">
        <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
          <h3 className="text-sm font-bold text-text-primary">
            {isEditing ? `Edit ${editingComponent?.name}` : "Komponen Kustom"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal komponen kustom"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-text-muted hover:bg-bg-secondary hover:text-text-primary md:h-auto md:w-auto md:p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 p-5">
          {error && (
            <p className="rounded-lg border border-[#E11D48]/30 bg-[#E11D48]/10 px-3 py-2 text-xs font-medium text-[#E11D48]">
              {error}
            </p>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Nama Komponen
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setError("");
                setName(e.target.value);
              }}
              placeholder="Contoh: Lampu Utama LED / Filter Oli"
              className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ComponentCategory)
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
                Interval KM (opsional)
              </label>
              <FormattedNumberInput
                value={intervalKm}
                onChange={(val) => {
                  setError("");
                  setIntervalKm(val);
                }}
                unitType="km"
                allowEmpty
                placeholder="5.000"
                className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Interval Bulan (opsional)
              </label>
              <input
                type="number"
                min={0}
                value={intervalMonthsText}
                onChange={(e) => {
                  setError("");
                  setIntervalMonthsText(e.target.value);
                }}
                placeholder="6"
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                KM Terakhir Ganti (opsional)
              </label>
              <FormattedNumberInput
                value={hasTypedLastKm ? lastKm : 0}
                onChange={(val) => {
                  setError("");
                  setHasTypedLastKm(val > 0);
                  setLastKm(val);
                }}
                unitType="km"
                allowEmpty
                placeholder="Kosongkan jika belum"
                className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Tgl Terakhir Ganti (opsional)
              </label>
              <input
                type="date"
                value={lastDate}
                onChange={(e) => {
                  setError("");
                  setLastDate(e.target.value);
                }}
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Estimasi Biaya (Rp)
            </label>
            <FormattedNumberInput
              value={estimatedCost}
              onChange={setEstimatedCost}
              unitType="rp"
              showReadableHint
              allowEmpty
              placeholder="50.000"
              className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg border border-border-studio px-3.5 py-2 text-xs font-medium text-text-secondary hover:bg-bg-secondary md:min-h-0"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59] md:min-h-0"
            >
              {isEditing ? "Simpan Perubahan" : "Simpan Komponen"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
