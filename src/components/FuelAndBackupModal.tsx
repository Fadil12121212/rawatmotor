"use client";

import { useState } from "react";
import { ClipboardList, Database, Fuel, X } from "lucide-react";
import { MonthlyExpensePoint } from "@/lib/calculations";
import {
  ComponentEvaluation,
  FuelLog,
  FuelSegment,
  RawatMotorStore,
  Vehicle,
} from "@/types/rawatmotor";
import { ServiceHistoryView } from "@/components/ServiceHistoryView";
import { FuelLogView } from "@/components/FuelLogView";
import { InsightsAndToolsView } from "@/components/InsightsAndToolsView";

type UtilityTab = "fuel" | "service" | "backup";

interface FuelAndBackupModalProps {
  open: boolean;
  onClose: () => void;
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  healthScore: number;
  segments: FuelSegment[];
  averageKmPerLiter: number | null;
  averageCostPerKm: number | null;
  monthlyExpenses: MonthlyExpensePoint[];
  store: RawatMotorStore;
  onOpenMultiService: () => void;
  onDeleteServiceLog: (logId: string) => void;
  onAddFuelLog: (log: FuelLog) => void;
  onDeleteFuelLog: (logId: string) => void;
  onExportBackup: () => void;
  onImportBackup: (imported: RawatMotorStore) => void;
  onClearSampleOrReset: () => void;
}

export function FuelAndBackupModal({
  open,
  onClose,
  vehicle,
  evaluations,
  healthScore,
  segments,
  averageKmPerLiter,
  averageCostPerKm,
  monthlyExpenses,
  store,
  onOpenMultiService,
  onDeleteServiceLog,
  onAddFuelLog,
  onDeleteFuelLog,
  onExportBackup,
  onImportBackup,
  onClearSampleOrReset,
}: FuelAndBackupModalProps) {
  const [tab, setTab] = useState<UtilityTab>("fuel");

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-border-studio bg-bg-main shadow-xl">
        <div className="flex items-center justify-between border-b border-border-studio bg-bg-card px-5 py-3.5 rounded-t-2xl">
          <div className="flex items-center gap-1.5">
            {[
              { id: "fuel" as UtilityTab, label: "BBM (km/L)", icon: Fuel },
              {
                id: "service" as UtilityTab,
                label: "Riwayat Servis",
                icon: ClipboardList,
              },
              {
                id: "backup" as UtilityTab,
                label: "Analitik & Backup",
                icon: Database,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-accent text-white"
                      : "text-text-secondary hover:bg-bg-secondary"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-bg-secondary"
            aria-label="Tutup catatan dan cadangan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === "fuel" && (
            <FuelLogView
              currentOdometer={vehicle.currentOdometer}
              fuelLogs={vehicle.fuelLogs}
              segments={segments}
              averageKmPerLiter={averageKmPerLiter}
              averageCostPerKm={averageCostPerKm}
              onAddFuelLog={onAddFuelLog}
              onDeleteFuelLog={onDeleteFuelLog}
            />
          )}
          {tab === "service" && (
            <ServiceHistoryView
              vehicle={vehicle}
              evaluations={evaluations}
              healthScore={healthScore}
              onOpenMultiService={() => {
                onClose();
                onOpenMultiService();
              }}
              onDeleteServiceLog={onDeleteServiceLog}
            />
          )}
          {tab === "backup" && (
            <InsightsAndToolsView
              monthlyExpenses={monthlyExpenses}
              store={store}
              onExportBackup={onExportBackup}
              onImportBackup={onImportBackup}
              onClearSampleOrReset={onClearSampleOrReset}
            />
          )}
        </div>
      </div>
    </div>
  );
}
