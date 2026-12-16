"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { createUniqueId, formatRupiah, getTodayISO } from "@/lib/calculations";
import { FormattedNumberInput } from "@/components/FormattedNumberInput";
import {
  MaintenanceComponent,
  ServiceLog,
  ServiceLogItem,
} from "@/types/rawatmotor";

interface ServiceRecordModalProps {
  open: boolean;
  onClose: () => void;
  components: MaintenanceComponent[];
  currentOdometer: number;
  preselectedComponentId?: string | null;
  onSave: (log: ServiceLog, updatedComponentIds: string[]) => void;
}

export function ServiceRecordModal({
  open,
  onClose,
  components,
  currentOdometer,
  preselectedComponentId,
  onSave,
}: ServiceRecordModalProps) {
  const [date, setDate] = useState(getTodayISO());
  const [odometer, setOdometer] = useState<number>(currentOdometer);
  const [workshop, setWorkshop] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    preselectedComponentId ? [preselectedComponentId] : []
  );
  const [itemCosts, setItemCosts] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const c of components) {
      initial[c.id] = c.estimatedCost;
    }
    return initial;
  });

  if (!open) return null;

  const toggleComponent = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const totalCost = selectedIds.reduce(
    (sum, id) => sum + (Number(itemCosts[id]) || 0),
    0
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;

    const parsedOdo = Math.max(0, Math.round(odometer || currentOdometer));
    const items: ServiceLogItem[] = selectedIds.map((id) => {
      const comp = components.find((c) => c.id === id);
      return {
        componentId: id,
        componentName: comp ? comp.name : "Komponen",
        cost: Math.max(0, Math.round(Number(itemCosts[id]) || 0)),
      };
    });

    const newLog: ServiceLog = {
      id: createUniqueId("srv"),
      date,
      odometer: parsedOdo,
      workshop: workshop.trim() || "Bengkel Umum / Mandiri",
      items,
      totalCost,
      notes: notes.trim(),
    };

    onSave(newLog, selectedIds);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-border-studio bg-bg-card shadow-lg">
        <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Catat Servis & Ganti Komponen
            </h2>
            <p className="text-xs text-text-muted">
              Komponen yang dicentang otomatis direset jadwalnya ke odometer &
              tanggal servis ini.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-text-muted hover:bg-bg-secondary hover:text-text-primary md:h-auto md:w-auto md:p-1.5"
            aria-label="Tutup modal catatan servis"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Tanggal Servis
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Odometer Servis (km)
                </label>
                <FormattedNumberInput
                  value={odometer}
                  onChange={setOdometer}
                  unitType="km"
                  showReadableHint
                  required
                  className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Nama Bengkel
                </label>
                <input
                  type="text"
                  value={workshop}
                  onChange={(e) => setWorkshop(e.target.value)}
                  placeholder="Contoh: AHASS / Bengkel"
                  className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-medium text-text-secondary">
                  Pilih Komponen yang Diganti / Diservis ({selectedIds.length}{" "}
                  dipilih)
                </label>
                <span className="num-mono text-xs font-semibold text-accent">
                  Total: {formatRupiah(totalCost)}
                </span>
              </div>
              <div className="max-h-60 space-y-1.5 overflow-y-auto rounded-xl border border-border-studio bg-bg-main p-2">
                {components.map((comp) => {
                  const checked = selectedIds.includes(comp.id);
                  return (
                    <div
                      key={comp.id}
                      className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 transition-colors ${
                        checked
                          ? "border-accent/50 bg-accent/10"
                          : "border-transparent hover:bg-bg-secondary"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleComponent(comp.id)}
                        className="flex flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? "border-accent bg-accent text-white"
                              : "border-border-studio bg-bg-card"
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <div>
                          <div className="text-xs font-medium text-text-primary">
                            {comp.name}
                          </div>
                          <div className="text-[11px] text-text-muted">
                            {comp.category}
                          </div>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-start gap-1.5">
                        <span className="pt-1.5 text-[11px] text-text-muted">
                          Rp
                        </span>
                        <div className="w-28">
                          <FormattedNumberInput
                            value={itemCosts[comp.id] ?? comp.estimatedCost}
                            onChange={(val) => {
                              setItemCosts((prev) => ({
                                ...prev,
                                [comp.id]: val,
                              }));
                              if (!checked) {
                                setSelectedIds((prev) => [...prev, comp.id]);
                              }
                            }}
                            unitType="rp"
                            showReadableHint
                            hintClassName="text-right text-[10px]"
                            className="w-full rounded-md border border-border-studio bg-bg-card px-2 py-1 text-right text-xs text-text-primary outline-none focus:border-accent"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Catatan Mekanik / Kondisi
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Pakai oli SAE 10W-30, tekanan ban disesuaikan, kampas rem masih 60%."
                className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border-studio px-5 py-4">
            <div className="text-xs text-text-secondary">
              Total Biaya:{" "}
              <span className="num-mono font-semibold text-text-primary">
                {formatRupiah(totalCost)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-border-studio px-4 py-2 text-xs font-medium text-text-secondary hover:bg-bg-secondary"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={selectedIds.length === 0}
                className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                Simpan Riwayat Servis
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
