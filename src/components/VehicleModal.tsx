"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { VEHICLE_CLASSES, createPresetComponents } from "@/lib/presets";
import { getTodayISO } from "@/lib/calculations";
import { Vehicle, VehicleClass } from "@/types/rawatmotor";

interface VehicleModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (vehicle: Vehicle) => void;
  initialVehicle?: Vehicle | null;
}

export function VehicleModal({
  open,
  onClose,
  onSave,
  initialVehicle,
}: VehicleModalProps) {
  const [name, setName] = useState(initialVehicle?.name ?? "");
  const [plateNumber, setPlateNumber] = useState(
    initialVehicle?.plateNumber ?? ""
  );
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>(
    initialVehicle?.vehicleClass ?? "matic-liquid"
  );
  const [year, setYear] = useState(
    String(initialVehicle?.year ?? new Date().getFullYear())
  );
  const [odometer, setOdometer] = useState(
    String(initialVehicle?.currentOdometer ?? 0)
  );
  const [dailyKmFallback, setDailyKmFallback] = useState(
    String(initialVehicle?.dailyKmFallback ?? 35)
  );
  const [lastOilKm, setLastOilKm] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  const isEditing = Boolean(initialVehicle);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Nama motor wajib diisi.");
      return;
    }

    const parsedOdo = Math.max(0, Math.round(Number(odometer) || 0));
    const parsedYear = Math.min(
      2035,
      Math.max(1980, Math.round(Number(year) || 2023))
    );
    const parsedDaily = Math.min(
      300,
      Math.max(5, Math.round(Number(dailyKmFallback) || 35))
    );
    const today = getTodayISO();

    if (initialVehicle) {
      onSave({
        ...initialVehicle,
        name: trimmedName,
        plateNumber: plateNumber.trim().toUpperCase() || "PLAT BELUM DIISI",
        year: parsedYear,
        currentOdometer: parsedOdo,
        dailyKmFallback: parsedDaily,
      });
    } else {
      const id = `motor-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const parsedLastOil = lastOilKm.trim()
        ? Math.min(parsedOdo, Math.max(0, Math.round(Number(lastOilKm) || 0)))
        : parsedOdo;
      const presetComponents = createPresetComponents(
        vehicleClass,
        parsedOdo,
        today
      ).map((c) =>
        c.name === "Oli Mesin" ? { ...c, lastServiceKm: parsedLastOil } : c
      );

      onSave({
        id,
        name: trimmedName,
        plateNumber: plateNumber.trim().toUpperCase() || "TANPA PLAT",
        vehicleClass,
        year: parsedYear,
        currentOdometer: parsedOdo,
        dailyKmFallback: parsedDaily,
        components: presetComponents,
        serviceLogs: [],
        fuelLogs: [],
        odometerHistory: [
          {
            id: `odo-${Date.now()}`,
            date: today,
            odometer: parsedOdo,
            note: "Odometer awal terdaftar",
          },
        ],
        tripLogs: [],
        createdAt: today,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl border border-border-studio bg-bg-card shadow-lg">
        <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              {isEditing ? "Edit Profil Motor" : "Tambah Motor Baru"}
            </h2>
            <p className="text-xs text-text-muted">
              {isEditing
                ? "Perbarui identitas dan estimasi jarak harian."
                : "Jadwal komponen standar pabrikan Indonesia dibuat otomatis."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-text-muted hover:bg-bg-secondary hover:text-text-primary"
            aria-label="Tutup modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-lg border border-[#E11D48]/30 bg-[#E11D48]/10 px-3 py-2 text-xs text-[#E11D48]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Nama / Model Motor
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Vario 160 ABS / Beat Street"
                className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Nomor Polisi
              </label>
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="B 1234 XYZ"
                className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm uppercase text-text-primary outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Tahun Perakitan
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                min={1980}
                max={2035}
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Odometer Saat Ini (km)
              </label>
              <input
                type="number"
                value={odometer}
                onChange={(e) => setOdometer(e.target.value)}
                min={0}
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Estimasi Harian (km/hari)
              </label>
              <input
                type="number"
                value={dailyKmFallback}
                onChange={(e) => setDailyKmFallback(e.target.value)}
                min={5}
                max={300}
                className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
              />
            </div>

            {!isEditing && (
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                  Odometer Ganti Oli Terakhir (opsional, km)
                </label>
                <input
                  type="number"
                  value={lastOilKm}
                  onChange={(e) => setLastOilKm(e.target.value)}
                  min={0}
                  placeholder="Kosongkan jika baru saja ganti oli hari ini"
                  className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                />
              </div>
            )}
          </div>

          {!isEditing && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Klasifikasi Motor (Preset Jadwal Pabrikan)
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {VEHICLE_CLASSES.map((cls) => {
                  const active = vehicleClass === cls.id;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => setVehicleClass(cls.id)}
                      className={`rounded-lg border p-2.5 text-left transition-colors ${
                        active
                          ? "border-accent bg-accent/10"
                          : "border-border-studio bg-bg-main hover:bg-bg-secondary"
                      }`}
                    >
                      <div className="text-xs font-semibold text-text-primary">
                        {cls.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-text-muted">
                        {cls.examples}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-border-studio pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border-studio px-4 py-2 text-xs font-medium text-text-secondary hover:bg-bg-secondary"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              {isEditing ? "Simpan Perubahan" : "Simpan Motor & Buat Jadwal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
