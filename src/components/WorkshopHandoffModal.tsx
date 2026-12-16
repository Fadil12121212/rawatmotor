"use client";

import { useMemo, useState } from "react";
import { Check, ClipboardCheck, X } from "lucide-react";
import { VEHICLE_CLASSES } from "@/lib/presets";
import {
  createUniqueId,
  formatDateID,
  formatNumber,
  formatRupiah,
  getTodayISO,
  sortEvaluationsForDisplay,
} from "@/lib/calculations";
import {
  ComponentEvaluation,
  ServiceLog,
  ServiceLogItem,
  Vehicle,
} from "@/types/rawatmotor";
import { StatusBadge } from "@/components/StatusBadge";
import { FormattedNumberInput } from "@/components/FormattedNumberInput";
import { getComponentKnowledge } from "@/lib/componentKnowledge";
import { getOilRecommendationForVehicle } from "@/lib/oilRecommendations";

interface WorkshopHandoffModalProps {
  open: boolean;
  onClose: () => void;
  vehicle: Vehicle;
  evaluations: ComponentEvaluation[];
  dailyKm: number;
  onSaveServiceLog: (log: ServiceLog, updatedComponentIds: string[]) => void;
}

function SessionQRVisual({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const grid: boolean[] = [];
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isCorner =
          (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
        if (isCorner) {
          grid.push(true);
        } else {
          const bit = ((hash >> ((r * 7 + c) % 24)) ^ (r + c)) & 1;
          grid.push(bit === 1);
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className="flex flex-col items-center rounded-lg border border-border-studio bg-white p-2">
      <svg
        viewBox="0 0 70 70"
        className="h-14 w-14"
        role="img"
        aria-label="Kode sesi bengkel"
      >
        {cells.map((filled, idx) => {
          if (!filled) return null;
          const r = Math.floor(idx / 7);
          const c = idx % 7;
          return (
            <rect
              key={idx}
              x={c * 10 + 1}
              y={r * 10 + 1}
              width="8"
              height="8"
              rx="1.5"
              fill="#18181B"
            />
          );
        })}
      </svg>
      <span className="num-mono mt-1 text-[9px] font-bold tracking-wider text-zinc-700">
        SESI #{seed}
      </span>
    </div>
  );
}

export function WorkshopHandoffModal({
  open,
  onClose,
  vehicle,
  evaluations,
  dailyKm,
  onSaveServiceLog,
}: WorkshopHandoffModalProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [workshopName, setWorkshopName] = useState("");
  const [serviceNotes, setServiceNotes] = useState("");
  const [odometerInput, setOdometerInput] = useState<number>(
    vehicle.currentOdometer
  );
  const oilRec = useMemo(() => getOilRecommendationForVehicle(vehicle), [vehicle]);

  if (!open) return null;

  const sessionCode = `RM-${String(vehicle.currentOdometer)
    .slice(-4)
    .padStart(4, "0")}`;

  const classLabel =
    VEHICLE_CLASSES.find((c) => c.id === vehicle.vehicleClass)?.label ??
    vehicle.vehicleClass;
  const worstFirst = sortEvaluationsForDisplay(evaluations);
  const unrecordedCount = evaluations.filter(
    (e) => e.status === "Belum dicatat"
  ).length;

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedTotal = checkedIds.reduce((sum, id) => {
    const comp = vehicle.components.find((c) => c.id === id);
    return sum + (comp?.estimatedCost ?? 0);
  }, 0);

  const handleSave = () => {
    if (checkedIds.length === 0) return;
    const today = getTodayISO();
    const items: ServiceLogItem[] = checkedIds.map((id) => {
      const comp = vehicle.components.find((c) => c.id === id);
      return {
        componentId: id,
        componentName: comp?.name ?? "Komponen",
        cost: comp?.estimatedCost ?? 0,
      };
    });

    onSaveServiceLog(
      {
        id: createUniqueId("srv"),
        date: today,
        odometer: odometerInput > 0 ? odometerInput : vehicle.currentOdometer,
        workshop: workshopName.trim() || "Bengkel Mode Serah Terima",
        items,
        totalCost: selectedTotal,
        notes: serviceNotes.trim(),
        workshopSessionCode: sessionCode,
        mechanicVerified: true,
      },
      checkedIds
    );
    setCheckedIds([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl border border-border-studio bg-bg-card shadow-xl">
        <div className="flex items-center justify-between rounded-t-2xl border-b border-border-studio bg-accent px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5" />
            <div>
              <h2 className="text-base font-bold">
                Mode Bengkel — Montir Lihat Persis Apa yang Kamu Lihat
              </h2>
              <p className="text-xs text-white/85">
                Centang komponen yang baru diganti lalu simpan catatan servis.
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
          {/* Vehicle Summary + QR Session */}
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-border-studio bg-bg-main p-4 sm:flex-row sm:items-center">
            <div className="grid flex-1 grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              <div>
                <span className="text-[11px] text-text-muted">Unit Motor</span>
                <div className="font-bold text-text-primary">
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
                <span className="mb-1 block text-[11px] text-text-muted">
                  Odometer Saat Ini (km)
                </span>
                <FormattedNumberInput
                  value={odometerInput}
                  onChange={setOdometerInput}
                  unitType="km"
                  showReadableHint
                  className="w-full rounded-lg border border-border-studio bg-bg-card px-2.5 py-1 text-sm font-extrabold text-accent outline-none focus:border-accent"
                />
              </div>
            </div>

            <SessionQRVisual seed={sessionCode} />
          </div>

          {/* Technical Specs (OEM: Oil, Tires, Pressure, Spark Plug, Battery, RON) */}
          {vehicle.specs && (
            <div className="rounded-xl border border-border-studio bg-bg-main p-3.5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  Spesifikasi Teknis Pabrikan
                </span>
                {(vehicle.specs.ccOrPower || vehicle.specs.engineConfig) && (
                  <span className="num-mono text-[11px] font-semibold text-accent">
                    {[vehicle.specs.ccOrPower, vehicle.specs.engineConfig]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-[11px] text-text-muted">Oli Mesin</span>
                  <div className="num-mono font-bold text-text-primary">
                    {vehicle.specs.engineOilVolume}
                    {vehicle.specs.oilSpec ? ` (${vehicle.specs.oilSpec})` : ""}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-text-muted">
                    Oli Gardan
                  </span>
                  <div className="num-mono font-bold text-text-primary">
                    {vehicle.specs.gearOilVolume}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-text-muted">Coolant</span>
                  <div className="num-mono font-bold text-text-primary">
                    {vehicle.specs.coolantVolume}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-text-muted">
                    Ban Depan / Blkg
                  </span>
                  <div className="num-mono font-bold text-text-primary">
                    {vehicle.specs.frontTire} / {vehicle.specs.rearTire}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-text-muted">
                    Tekanan (Solo / Bonceng)
                  </span>
                  <div className="num-mono font-bold text-text-primary">
                    {vehicle.specs.tirePressureSolo &&
                    vehicle.specs.tirePressurePillion
                      ? `${vehicle.specs.tirePressureSolo} · ${vehicle.specs.tirePressurePillion}`
                      : vehicle.specs.tirePressure}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-text-muted">Busi</span>
                  <div className="num-mono font-bold text-text-primary">
                    {vehicle.specs.sparkPlug}
                  </div>
                </div>
                {vehicle.specs.recommendedRon && (
                  <div>
                    <span className="text-[11px] text-text-muted">
                      BBM / Kompresi
                    </span>
                    <div className="num-mono font-bold text-text-primary">
                      {vehicle.specs.recommendedRon}
                      {vehicle.specs.compressionRatio &&
                      vehicle.specs.compressionRatio !== "-"
                        ? ` (${vehicle.specs.compressionRatio})`
                        : ""}
                    </div>
                  </div>
                )}
                {vehicle.specs.batterySpec && (
                  <div>
                    <span className="text-[11px] text-text-muted">
                      Aki / Baterai
                    </span>
                    <div className="num-mono font-bold text-text-primary">
                      {vehicle.specs.batterySpec}
                    </div>
                  </div>
                )}
                {(vehicle.specs.fuelOrBatteryCapacity ||
                  vehicle.specs.fuelOrBatterySpec) && (
                  <div>
                    <span className="text-[11px] text-text-muted">
                      Kapasitas Tangki / Daya
                    </span>
                    <div className="num-mono font-bold text-text-primary">
                      {vehicle.specs.fuelOrBatteryCapacity ||
                        vehicle.specs.fuelOrBatterySpec}
                    </div>
                  </div>
                )}
              </div>
              {/* Rekomendasi Oli untuk Mekanik */}
              <div className="mt-2.5 border-t border-border-studio pt-2.5 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-accent">
                    Rekomendasi Oli ({oilRec.sae} · {oilRec.jaso} ·{" "}
                    {oilRec.capacity}):
                  </span>
                  <span className="text-text-secondary">
                    OEM: {oilRec.tiers.oem.products[0]} · Harian:{" "}
                    {oilRec.tiers.dailySemiSynth.products[0]} · Full Sintetis:{" "}
                    {oilRec.tiers.fullSynthEster.products[0]}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Worst-first Checklist */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Centang Komponen yang Diganti ({checkedIds.length} dipilih)
                </h3>
                {unrecordedCount > 0 && (
                  <span className="num-mono rounded-full border border-border-studio bg-bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
                    {unrecordedCount} komponen belum dicatat
                  </span>
                )}
              </div>
              <span className="num-mono text-xs font-bold text-accent">
                Perkiraan Total: {formatRupiah(selectedTotal)}
              </span>
            </div>

            <div className="divide-y divide-border-studio rounded-xl border border-border-studio bg-bg-main">
              {worstFirst.map((ev) => {
                const checked = checkedIds.includes(ev.component.id);
                const isOilItem =
                  ev.component.name.toLowerCase().includes("oli mesin") ||
                  ev.component.name.toLowerCase().includes("oli samping") ||
                  ev.component.name.toLowerCase().includes("oli reducer");
                const brands = getComponentKnowledge(
                  ev.component.name,
                  vehicle.name
                ).recommendedBrands;
                const brandText = isOilItem
                  ? `${oilRec.tiers.oem.products[0]} · ${oilRec.tiers.dailySemiSynth.products[0]} · ${oilRec.tiers.fullSynthEster.products[0]}`
                  : [
                      brands.oem[0],
                      brands.aftermarketDaily[0],
                      brands.performanceOrTouring?.[0],
                    ]
                      .filter(Boolean)
                      .join(" · ");
                const needsAttention =
                  ev.status === "Terlewat" ||
                  ev.status === "Segera Ganti" ||
                  checked;
                return (
                  <button
                    key={ev.component.id}
                    type="button"
                    onClick={() => toggleCheck(ev.component.id)}
                    className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs transition-colors ${
                      checked ? "bg-accent/10" : "hover:bg-bg-secondary/60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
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
                        <div className="font-semibold text-text-primary">
                          {ev.component.name}
                        </div>
                        <div className="num-mono text-[11px] text-text-muted">
                          {ev.status === "Belum dicatat"
                            ? "Belum dicatat · Belum ada riwayat ganti"
                            : ev.isDateUnset
                              ? `Terakhir: ${formatNumber(ev.component.lastServiceKm)} km (Waktu belum diatur)`
                              : `Terakhir: ${formatNumber(ev.component.lastServiceKm)} km (${formatDateID(ev.component.lastServiceDate)})`}
                        </div>
                        {needsAttention && (
                          <div className="mt-0.5 text-[10px] text-text-secondary">
                            <span className="font-semibold text-accent">
                              Opsi Merek:{" "}
                            </span>
                            {brandText}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="num-mono text-xs font-bold text-text-primary">
                        {ev.remainingPct}%
                      </span>
                      <StatusBadge status={ev.status} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Workshop & Notes */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={workshopName}
              onChange={(e) => setWorkshopName(e.target.value)}
              placeholder="Nama bengkel (opsional)"
              className="rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
            />
            <input
              type="text"
              value={serviceNotes}
              onChange={(e) => setServiceNotes(e.target.value)}
              placeholder="Catatan mekanik (opsional)"
              className="rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-xs text-text-primary outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border-studio px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border-studio px-4 py-2 text-xs font-medium text-text-secondary hover:bg-bg-secondary"
          >
            Tutup
          </button>
          <button
            type="button"
            disabled={checkedIds.length === 0}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" />
            Simpan Catatan Servis
          </button>
        </div>
      </div>
    </div>
  );
}
