"use client";

import { useState } from "react";
import { Download, Search, Trash2, Wrench } from "lucide-react";
import {
  formatDateID,
  formatNumber,
  formatRupiah,
} from "@/lib/calculations";
import {
  generateMaintenanceCardPNG,
  generateWearReceiptPNG,
} from "@/lib/certificateCanvas";
import { ComponentEvaluation, Vehicle } from "@/types/rawatmotor";

interface ServiceHistoryViewProps {
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  healthScore: number;
  onOpenMultiService: () => void;
  onDeleteServiceLog: (logId: string) => void;
}

export function ServiceHistoryView({
  vehicle,
  evaluations,
  healthScore,
  onOpenMultiService,
  onDeleteServiceLog,
}: ServiceHistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("Semua");

  const sortedLogs = [...vehicle.serviceLogs].sort(
    (a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer
  );

  const availableYears = Array.from(
    new Set(sortedLogs.map((l) => l.date.slice(0, 4)))
  ).sort((a, b) => b.localeCompare(a));

  const filtered = sortedLogs
    .filter((log) =>
      yearFilter === "Semua" ? true : log.date.startsWith(yearFilter)
    )
    .filter((log) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      const inWorkshop = log.workshop.toLowerCase().includes(q);
      const inNotes = log.notes.toLowerCase().includes(q);
      const inItems = log.items.some((item) =>
        item.componentName.toLowerCase().includes(q)
      );
      return inWorkshop || inNotes || inItems;
    });

  const totalSpentFiltered = filtered.reduce((acc, l) => acc + l.totalCost, 0);

  return (
    <div className="space-y-5">
      {/* Header & Actions */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-text-primary">
            Riwayat Servis & Kartu Bukti
          </h1>
          <p className="text-xs text-text-muted">
            Catatan perawatan lengkap dan generator kartu sertifikat HD (1080×1350px).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              generateWearReceiptPNG(vehicle, evaluations, healthScore)
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-studio bg-bg-card px-3.5 py-2 text-xs font-semibold text-text-primary hover:bg-bg-secondary"
          >
            <Download className="h-4 w-4 text-accent" />
            Struk Keausan (.PNG)
          </button>
          <button
            type="button"
            onClick={() =>
              generateMaintenanceCardPNG(vehicle, evaluations, healthScore)
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-studio bg-bg-card px-3.5 py-2 text-xs font-semibold text-text-primary hover:bg-bg-secondary"
          >
            <Download className="h-4 w-4 text-accent" />
            Kartu Riwayat (.PNG)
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

      {/* Search & Year Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-border-studio bg-bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama komponen, bengkel, atau catatan..."
            className="w-full rounded-lg border border-border-studio bg-bg-main py-2 pl-9 pr-3 text-xs text-text-primary outline-none focus:border-accent"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Filter tahun riwayat servis"
            className="rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs font-medium text-text-primary outline-none focus:border-accent"
          >
            <option value="Semua">Semua Tahun</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <div className="text-right text-xs">
            <span className="text-text-muted">Total: </span>
            <span className="num-mono font-semibold text-text-primary">
              {formatRupiah(totalSpentFiltered)}
            </span>
          </div>
        </div>
      </div>

      {/* Service Log List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border-studio bg-bg-card p-8 text-center">
          <p className="text-sm font-medium text-text-primary">
            Belum ada riwayat servis yang cocok
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Catat servis pertama Anda untuk membangun rekam jejak perawatan
            motor.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((log) => (
            <article
              key={log.id}
              className="rounded-xl border border-border-studio bg-bg-card p-4"
            >
              <div className="flex flex-col justify-between gap-2 border-b border-border-studio pb-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="num-mono text-xs font-semibold text-accent">
                      {formatDateID(log.date)}
                    </span>
                    <span className="text-text-muted">·</span>
                    <span className="num-mono text-xs font-semibold text-text-primary">
                      {formatNumber(log.odometer)} km
                    </span>
                    <span className="text-text-muted">·</span>
                    <span className="text-xs font-medium text-text-secondary">
                      {log.workshop}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="num-mono text-sm font-bold text-text-primary">
                    {formatRupiah(log.totalCost)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteServiceLog(log.id)}
                    className="rounded-lg border border-border-studio p-1.5 text-text-muted hover:border-[#E11D48]/40 hover:bg-[#E11D48]/10 hover:text-[#E11D48]"
                    title="Hapus catatan servis"
                    aria-label="Hapus catatan servis"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {log.items.map((item, idx) => (
                  <span
                    key={`${log.id}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-studio bg-bg-main px-2.5 py-1 text-xs text-text-primary"
                  >
                    <span className="font-medium">{item.componentName}</span>
                    <span className="num-mono text-[11px] text-text-muted">
                      {formatRupiah(item.cost)}
                    </span>
                  </span>
                ))}
              </div>

              {log.notes && (
                <p className="mt-2.5 text-xs text-text-secondary">
                  Catatan: {log.notes}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
