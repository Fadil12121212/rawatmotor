"use client";

import { ClipboardCheck, Wrench, X } from "lucide-react";
import { VEHICLE_CLASSES } from "@/lib/presets";
import { formatDateID, formatNumber } from "@/lib/calculations";
import { ComponentEvaluation, Vehicle } from "@/types/rawatmotor";
import { StatusBadge } from "@/components/StatusBadge";

interface WorkshopHandoffModalProps {
  open: boolean;
  onClose: () => void;
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  dailyKm: number;
  onOpenServiceRecord: () => void;
}

export function WorkshopHandoffModal({
  open,
  onClose,
  vehicle,
  evaluations,
  dailyKm,
  onOpenServiceRecord,
}: WorkshopHandoffModalProps) {
  if (!open) return null;

  const classLabel =
    VEHICLE_CLASSES.find((c) => c.id === vehicle.vehicleClass)?.label ??
    vehicle.vehicleClass;
  const worstFirst = [...evaluations].sort((a, b) => b.maxRatio - a.maxRatio);
  const latestService = [...vehicle.serviceLogs].sort((a, b) =>
    b.date.localeCompare(a.date)
  )[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-xl border border-border-studio bg-bg-card shadow-lg">
        <div className="flex items-center justify-between border-b border-border-studio bg-accent px-5 py-4 text-white rounded-t-xl">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5" />
            <div>
              <h2 className="text-base font-bold">
                Mode Bengkel — Ringkasan Mekanik
              </h2>
              <p className="text-xs text-white/85">
                Tunjukkan layar ini ke mekanik di meja servis.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
            aria-label="Tutup mode bengkel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Vehicle Summary */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-border-studio bg-bg-main p-3.5 text-xs sm:grid-cols-3">
            <div>
              <span className="text-[11px] text-text-muted">Unit Motor</span>
              <div className="font-semibold text-text-primary">
                {vehicle.name}
              </div>
              <div className="text-[11px] text-text-secondary">
                {vehicle.plateNumber} · {vehicle.year}
              </div>
            </div>
            <div>
              <span className="text-[11px] text-text-muted">Klasifikasi</span>
              <div className="font-semibold text-text-primary">
                {classLabel}
              </div>
              <div className="num-mono text-[11px] text-text-secondary">
                ~{formatNumber(dailyKm, 1)} km/hari
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-[11px] text-text-muted">Odometer</span>
              <div className="num-mono text-base font-bold text-accent">
                {formatNumber(vehicle.currentOdometer)} km
              </div>
            </div>
          </div>

          {/* Worst-first components */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
              Daftar Komponen (Urut Prioritas Terkritis)
            </h3>
            <div className="divide-y divide-border-studio rounded-xl border border-border-studio bg-bg-main">
              {worstFirst.map((ev) => (
                <div
                  key={ev.component.id}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-semibold text-text-primary">
                      {ev.component.name}
                    </div>
                    <div className="num-mono text-[11px] text-text-muted">
                      Terakhir: {formatNumber(ev.component.lastServiceKm)} km (
                      {formatDateID(ev.component.lastServiceDate)})
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="num-mono text-xs font-semibold text-text-primary">
                      {ev.remainingPct}%
                    </span>
                    <StatusBadge status={ev.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {latestService && (
            <div className="rounded-xl border border-border-studio bg-bg-main p-3.5 text-xs">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                Servis Terakhir ({formatDateID(latestService.date)})
              </span>
              <div className="mt-1 font-medium text-text-primary">
                {latestService.workshop} ·{" "}
                <span className="num-mono">
                  {formatNumber(latestService.odometer)} km
                </span>
              </div>
              {latestService.notes && (
                <p className="mt-1 text-text-secondary">
                  {latestService.notes}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border-studio px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border-studio px-4 py-2 text-xs font-medium text-text-secondary hover:bg-bg-secondary"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenServiceRecord();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Wrench className="h-3.5 w-3.5" />
            Tandai Sudah Diservis
          </button>
        </div>
      </div>
    </div>
  );
}
