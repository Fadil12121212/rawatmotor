"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Search, Trash2, X } from "lucide-react";
import {
  BIKE_MODELS,
  BikeModelSpec,
  formatPlainModelTag,
} from "@/lib/bikeModels";
import {
  PresetOptions,
  QuickSetupOverride,
  VEHICLE_CLASSES,
  createPresetComponents,
  createSmartPresetComponents,
} from "@/lib/presets";
import { createUniqueId, formatNumber, getTodayISO } from "@/lib/calculations";
import { FormattedNumberInput } from "@/components/FormattedNumberInput";
import {
  BikeSpecs,
  PaintColorId,
  Vehicle,
  VehicleClass,
} from "@/types/rawatmotor";

type BrandFilter =
  | "Semua"
  | "Honda"
  | "Yamaha"
  | "Suzuki"
  | "Kawasaki"
  | "Vespa"
  | "Motor Listrik";

const BRAND_CHIPS: BrandFilter[] = [
  "Semua",
  "Honda",
  "Yamaha",
  "Suzuki",
  "Kawasaki",
  "Vespa",
  "Motor Listrik",
];

interface VehicleModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (vehicle: Vehicle) => void;
  onDelete?: (vehicleId: string) => void;
  initialVehicle?: Vehicle | null;
  initialModelId?: string | null;
}

export function VehicleModal({
  open,
  onClose,
  onSave,
  onDelete,
  initialVehicle,
  initialModelId,
}: VehicleModalProps) {
  const isEditing = Boolean(initialVehicle);
  const preselectedModel = useMemo(
    () =>
      !initialVehicle && initialModelId
        ? BIKE_MODELS.find((m) => m.id === initialModelId) ?? null
        : null,
    [initialVehicle, initialModelId]
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(preselectedModel ? 2 : 1);

  const [brandFilter, setBrandFilter] = useState<BrandFilter>("Semua");
  const [modelSearch, setModelSearch] = useState("");
  const [selectedModelId, setSelectedModelId] = useState<string>(
    initialVehicle?.modelId ?? preselectedModel?.id ?? "other"
  );
  const [selectedSpecs, setSelectedSpecs] = useState<BikeSpecs | undefined>(
    initialVehicle?.specs ?? preselectedModel?.specs
  );
  const [selectedPresetOptions, setSelectedPresetOptions] = useState<
    PresetOptions | undefined
  >(preselectedModel?.presetOptions);
  const [selectedPaint, setSelectedPaint] = useState<PaintColorId | undefined>(
    initialVehicle?.paintColor ?? preselectedModel?.defaultPaintId
  );

  const [vehicleClass, setVehicleClass] = useState<VehicleClass>(
    initialVehicle?.vehicleClass ?? preselectedModel?.category ?? "matic-liquid"
  );
  const [name, setName] = useState(
    initialVehicle?.name ??
      (preselectedModel
        ? `${preselectedModel.brand} ${preselectedModel.modelName}`
        : "")
  );
  const [plateNumber, setPlateNumber] = useState(
    initialVehicle?.plateNumber ?? ""
  );
  const [year, setYear] = useState(
    String(initialVehicle?.year ?? new Date().getFullYear())
  );
  const [odometer, setOdometer] = useState<number>(
    initialVehicle?.currentOdometer ?? 12000
  );
  const [odoJumpWarning, setOdoJumpWarning] = useState<number | null>(null);
  const [dailyKmFallback, setDailyKmFallback] = useState(
    String(initialVehicle?.dailyKmFallback ?? 35)
  );
  const [quickOverrides, setQuickOverrides] = useState<
    Record<string, QuickSetupOverride>
  >({});
  const [stnkAnnualExpiry, setStnkAnnualExpiry] = useState(
    initialVehicle?.stnkAnnualExpiry ?? ""
  );
  const [stnkFiveYearExpiry, setStnkFiveYearExpiry] = useState(
    initialVehicle?.stnkFiveYearExpiry ?? ""
  );
  const [simExpiry, setSimExpiry] = useState(initialVehicle?.simExpiry ?? "");
  const [annualTaxEstimate, setAnnualTaxEstimate] = useState<number>(
    initialVehicle?.annualTaxEstimate ?? 0
  );
  const [error, setError] = useState("");

  const quickSetupComponents = useMemo(() => {
    const today = getTodayISO();
    return createPresetComponents(
      vehicleClass,
      odometer,
      today,
      selectedPresetOptions
    ).slice(0, 6);
  }, [vehicleClass, odometer, selectedPresetOptions]);

  const filteredModels = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    return BIKE_MODELS.filter((m) => {
      if (brandFilter === "Motor Listrik") {
        if (m.category !== "motor-listrik") return false;
      } else if (brandFilter === "Vespa") {
        if (m.brand !== "Vespa" && m.brand !== "Royal Enfield") return false;
      } else if (brandFilter !== "Semua") {
        if (m.brand !== brandFilter) return false;
      }
      if (!q) return true;
      return (
        m.brand.toLowerCase().includes(q) ||
        m.modelName.toLowerCase().includes(q) ||
        m.ccOrWatt.toLowerCase().includes(q)
      );
    });
  }, [brandFilter, modelSearch]);

  if (!open) return null;

  const defaultNameForClass = (cls: VehicleClass) => {
    const found = VEHICLE_CLASSES.find((c) => c.id === cls);
    return found ? found.shortLabel : "Motor Saya";
  };

  const handleSelectModel = (model: BikeModelSpec | null) => {
    if (!model) {
      setSelectedModelId("other");
      setSelectedSpecs(undefined);
      setSelectedPresetOptions(undefined);
      return;
    }
    setSelectedModelId(model.id);
    setVehicleClass(model.category);
    setSelectedSpecs(model.specs);
    setSelectedPresetOptions(model.presetOptions);
    setSelectedPaint(model.defaultPaintId);
    setName(`${model.brand} ${model.modelName}`);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initialVehicle) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Nama motor wajib diisi.");
      return;
    }
    const parsedOdo = Math.max(0, Math.round(odometer || 0));
    if (
      parsedOdo - initialVehicle.currentOdometer > 25000 &&
      odoJumpWarning !== parsedOdo
    ) {
      setOdoJumpWarning(parsedOdo);
      setError(
        `Odometer naik ${formatNumber(
          parsedOdo - initialVehicle.currentOdometer
        )} km — pastikan jumlah nol sudah benar, lalu klik Simpan Perubahan lagi.`
      );
      return;
    }
    const parsedYear = Math.min(
      2035,
      Math.max(1980, Math.round(Number(year) || 2023))
    );
    const parsedDaily = Math.min(
      300,
      Math.max(5, Math.round(Number(dailyKmFallback) || 35))
    );
    const parsedTax =
      annualTaxEstimate > 0 ? Math.round(annualTaxEstimate) : undefined;

    onSave({
      ...initialVehicle,
      name: trimmedName,
      plateNumber: plateNumber.trim().toUpperCase() || "PLAT BELUM DIISI",
      year: parsedYear,
      currentOdometer: parsedOdo,
      dailyKmFallback: parsedDaily,
      stnkAnnualExpiry: stnkAnnualExpiry || undefined,
      stnkFiveYearExpiry: stnkFiveYearExpiry || undefined,
      simExpiry: simExpiry || undefined,
      annualTaxEstimate: parsedTax,
    });
    onClose();
  };

  const handleQuickSetupSubmit = (skipQuickOverrides = false) => {
    const parsedOdo = Math.max(0, Math.round(odometer || 0));
    const today = getTodayISO();
    const effectiveOverrides = skipQuickOverrides ? {} : quickOverrides;

    for (const [compName, ov] of Object.entries(effectiveOverrides)) {
      if (ov.mode === "km") {
        const kmVal = Math.max(0, Math.round(ov.lastKm ?? 0));
        if (kmVal > parsedOdo) {
          setError(
            `KM terakhir ganti "${compName}" (${formatNumber(kmVal)} km) tidak boleh lebih besar dari odometer (${formatNumber(parsedOdo)} km).`
          );
          return;
        }
      }
    }

    setError("");
    const finalName = name.trim() || defaultNameForClass(vehicleClass);
    const parsedTax =
      annualTaxEstimate > 0 ? Math.round(annualTaxEstimate) : undefined;

    onSave({
      id: createUniqueId("motor"),
      name: finalName,
      plateNumber: plateNumber.trim().toUpperCase() || "MOTOR SAYA",
      vehicleClass,
      modelId: selectedModelId === "other" ? undefined : selectedModelId,
      specs: selectedSpecs,
      paintColor: selectedPaint,
      stnkAnnualExpiry: stnkAnnualExpiry || undefined,
      stnkFiveYearExpiry: stnkFiveYearExpiry || undefined,
      simExpiry: simExpiry || undefined,
      annualTaxEstimate: parsedTax,
      year: new Date().getFullYear(),
      currentOdometer: parsedOdo,
      dailyKmFallback: 35,
      components: createSmartPresetComponents(
        vehicleClass,
        parsedOdo,
        null,
        today,
        selectedPresetOptions,
        effectiveOverrides
      ),
      serviceLogs: [],
      fuelLogs: [],
      odometerHistory: [
        {
          id: createUniqueId("odo"),
          date: today,
          odometer: parsedOdo,
          note: "Odometer awal terdaftar",
        },
      ],
      tripLogs: [],
      createdAt: today,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl rounded-2xl border border-border-studio bg-bg-card shadow-lg">
        <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              {isEditing
                ? "Edit Profil Motor"
                : "Cek Motor Saya dalam 30 Detik"}
            </h2>
            <p className="text-xs text-text-muted">
              {isEditing
                ? "Perbarui identitas, estimasi harian, dan pajak STNK."
                : `Langkah ${step} dari 3 · Pilih model dari 60+ motor Indonesia`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-text-muted hover:bg-bg-secondary hover:text-text-primary md:h-auto md:w-auto md:p-1.5"
            aria-label="Tutup modal pengaturan motor"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isEditing ? (
          <form onSubmit={handleEditSubmit} className="space-y-4 p-5">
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
                <FormattedNumberInput
                  value={odometer}
                  onChange={(val) => {
                    setOdometer(val);
                    setOdoJumpWarning(null);
                    setError("");
                  }}
                  unitType="km"
                  showReadableHint
                  required
                  className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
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

              <div className="sm:col-span-2 border-t border-border-studio pt-3">
                <div className="mb-2 text-xs font-semibold text-text-primary">
                  Administrasi &amp; Pajak STNK (Opsional)
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                      Pajak Tahunan (1 Thn)
                    </label>
                    <input
                      type="date"
                      value={stnkAnnualExpiry}
                      onChange={(e) => setStnkAnnualExpiry(e.target.value)}
                      className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                      Pajak Kaleng (5 Thn)
                    </label>
                    <input
                      type="date"
                      value={stnkFiveYearExpiry}
                      onChange={(e) => setStnkFiveYearExpiry(e.target.value)}
                      className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                      Masa Berlaku SIM C
                    </label>
                    <input
                      type="date"
                      value={simExpiry}
                      onChange={(e) => setSimExpiry(e.target.value)}
                      className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                      Estimasi Pajak (Rp)
                    </label>
                    <FormattedNumberInput
                      value={annualTaxEstimate}
                      onChange={setAnnualTaxEstimate}
                      unitType="rp"
                      showReadableHint
                      allowEmpty
                      placeholder="320.000"
                      className="w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-studio pt-4">
              {isEditing && initialVehicle && onDelete ? (
                confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#E11D48]">
                      Hapus motor ini?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(initialVehicle.id);
                        onClose();
                      }}
                      className="rounded-lg bg-[#E11D48] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#BE123C]"
                    >
                      Ya, Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg border border-border-studio px-2.5 py-1.5 text-xs text-text-secondary"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E11D48]/30 px-3 py-2 text-xs font-semibold text-[#E11D48] hover:bg-[#E11D48]/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus Motor</span>
                  </button>
                )
              ) : (
                <div />
              )}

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
                  className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-4 p-5">
            {/* Step Progress Dots */}
            <div className="flex items-center gap-2">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    s <= step ? "bg-accent" : "bg-bg-secondary"
                  }`}
                />
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-3">
                {/* Brand Filter Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {BRAND_CHIPS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBrandFilter(b)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        brandFilter === b
                          ? "border-accent bg-accent text-white"
                          : "border-border-studio bg-bg-main text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>

                {/* Search Box */}
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                  <input
                    type="text"
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                    placeholder="Cari model (Vario 160, Ninja 150 RR, WR155R, Alva Cervo...)"
                    className="w-full rounded-lg border border-border-studio bg-bg-main py-2 pl-8 pr-3 text-xs text-text-primary outline-none focus:border-accent"
                  />
                </div>

                {/* Model Picker List */}
                <div className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-border-studio bg-bg-main p-2">
                  <button
                    type="button"
                    onClick={() => handleSelectModel(null)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs ${
                      selectedModelId === "other"
                        ? "bg-accent/10 font-semibold text-accent"
                        : "text-text-secondary hover:bg-bg-secondary"
                    }`}
                  >
                    <span>Model Lainnya (Pilih 8 Arsitektur Manual)</span>
                  </button>
                  {filteredModels.map((m) => {
                    const active = selectedModelId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleSelectModel(m)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs ${
                          active
                            ? "bg-accent font-semibold text-white"
                            : "text-text-primary hover:bg-bg-secondary"
                        }`}
                      >
                        <span className="min-w-0 font-medium">
                          {m.brand} {m.modelName}
                        </span>
                        <span
                          className={`num-mono shrink-0 text-[10px] ${
                            active ? "text-white/90" : "text-text-muted"
                          }`}
                        >
                          {formatPlainModelTag(m)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Auto Spec Badges when a model is picked */}
                {selectedSpecs && selectedModelId !== "other" && (
                  <div className="flex flex-wrap gap-1.5 rounded-xl border border-border-studio bg-bg-main px-3 py-2 text-[11px]">
                    <span className="num-mono rounded-md bg-bg-card px-2 py-0.5 font-semibold text-text-primary">
                      Oli: {selectedSpecs.engineOilVolume}
                    </span>
                    <span className="num-mono rounded-md bg-bg-card px-2 py-0.5 font-semibold text-text-primary">
                      Ban: {selectedSpecs.frontTire} / {selectedSpecs.rearTire}
                    </span>
                    <span className="num-mono rounded-md bg-bg-card px-2 py-0.5 font-semibold text-text-primary">
                      Angin: {selectedSpecs.tirePressure}
                    </span>
                    <span className="num-mono rounded-md bg-bg-card px-2 py-0.5 font-semibold text-text-primary">
                      {selectedSpecs.sparkPlug !== "-"
                        ? `Busi: ${selectedSpecs.sparkPlug}`
                        : selectedSpecs.fuelOrBatterySpec}
                    </span>
                  </div>
                )}

                {selectedModelId === "other" && (
                  <div className="grid max-h-44 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                    {VEHICLE_CLASSES.map((cls) => {
                      const active = vehicleClass === cls.id;
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => setVehicleClass(cls.id)}
                          className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                            active
                              ? "border-accent bg-accent/10"
                              : "border-border-studio bg-bg-main hover:bg-bg-secondary"
                          }`}
                        >
                          <div className="text-[11px] font-semibold leading-snug text-text-primary">
                            {cls.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium text-text-secondary">
                    Nama Motor (opsional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={`Contoh: ${defaultNameForClass(vehicleClass)}`}
                    className="w-full rounded-lg border border-border-studio bg-bg-main px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-text-primary">
                  2. Berapa Odometer Saat Ini?
                </label>
                <div className="flex items-start gap-2">
                  <FormattedNumberInput
                    value={odometer}
                    onChange={setOdometer}
                    unitType="km"
                    showReadableHint
                    autoFocus
                    required
                    className="w-full rounded-lg border border-border-studio bg-bg-main px-3.5 py-2.5 text-lg font-bold text-text-primary outline-none focus:border-accent"
                  />
                  <span className="pt-2.5 text-sm font-semibold text-text-secondary">
                    km
                  </span>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-text-primary">
                      3. Atur Cepat Komponen Utama (Opsional)
                    </label>
                    <p className="mt-0.5 text-[11px] text-text-muted">
                      Pilih kondisi komponen yang Anda ingat, atau biarkan{" "}
                      <strong>Tidak tahu</strong>. Tanggal opsional (bisa isi KM saja).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickSetupSubmit(true)}
                    className="shrink-0 rounded-full border border-border-studio px-2.5 py-1 text-[11px] font-semibold text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                  >
                    Lewati langkah ini
                  </button>
                </div>

                {error && (
                  <p className="rounded-lg border border-[#E11D48]/30 bg-[#E11D48]/10 px-3 py-2 text-xs text-[#E11D48]">
                    {error}
                  </p>
                )}

                <div className="max-h-56 divide-y divide-border-studio overflow-y-auto rounded-xl border border-border-studio bg-bg-main">
                  {quickSetupComponents.map((comp) => {
                    const ov = quickOverrides[comp.name] ?? { mode: "unknown" };
                    const kmTooHigh =
                      ov.mode === "km" && (ov.lastKm ?? 0) > odometer;
                    return (
                      <div key={comp.id} className="space-y-2 px-3 py-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-text-primary">
                            {comp.name}
                          </span>
                          <div className="flex items-center gap-1">
                            {(
                              [
                                { id: "unknown", label: "Tidak tahu" },
                                { id: "now", label: "Baru diganti" },
                                { id: "km", label: "Isi KM" },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  setError("");
                                  setQuickOverrides((prev) => ({
                                    ...prev,
                                    [comp.name]:
                                      opt.id === "km"
                                        ? {
                                            mode: "km",
                                            lastKm:
                                              prev[comp.name]?.lastKm ??
                                              Math.max(0, odometer - 500),
                                            lastDate:
                                              prev[comp.name]?.lastDate ?? "",
                                          }
                                        : { mode: opt.id },
                                  }));
                                }}
                                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                  ov.mode === opt.id
                                    ? "bg-accent text-white"
                                    : "border border-border-studio bg-bg-card text-text-secondary hover:text-text-primary"
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {ov.mode === "km" && (
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <FormattedNumberInput
                                  value={ov.lastKm ?? 0}
                                  onChange={(val) => {
                                    setError("");
                                    setQuickOverrides((prev) => ({
                                      ...prev,
                                      [comp.name]: {
                                        ...ov,
                                        mode: "km",
                                        lastKm: val,
                                      },
                                    }));
                                  }}
                                  unitType="km"
                                  placeholder="KM terakhir"
                                  className={`w-full rounded-lg border bg-bg-card px-2.5 py-1.5 text-xs font-semibold text-text-primary outline-none focus:border-accent ${
                                    kmTooHigh
                                      ? "border-[#E11D48]"
                                      : "border-border-studio"
                                  }`}
                                />
                                <span className="text-[11px] font-medium text-text-muted">
                                  km
                                </span>
                              </div>
                              {kmTooHigh && (
                                <p className="mt-0.5 text-[10px] font-medium text-[#E11D48]">
                                  Maksimal {formatNumber(odometer)} km
                                </p>
                              )}
                            </div>
                            <div>
                              <input
                                type="date"
                                value={ov.lastDate ?? ""}
                                onChange={(e) =>
                                  setQuickOverrides((prev) => ({
                                    ...prev,
                                    [comp.name]: {
                                      ...ov,
                                      mode: "km",
                                      lastDate: e.target.value,
                                    },
                                  }))
                                }
                                aria-label={`Tanggal ganti ${comp.name} (opsional)`}
                                className="num-mono w-full rounded-lg border border-border-studio bg-bg-card px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-border-studio pt-3">
                  <div className="mb-2 text-xs font-semibold text-text-primary">
                    Administrasi &amp; Pajak STNK (Opsional)
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                        Pajak Tahunan (1 Thn)
                      </label>
                      <input
                        type="date"
                        value={stnkAnnualExpiry}
                        onChange={(e) => setStnkAnnualExpiry(e.target.value)}
                        className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                        Pajak Kaleng (5 Thn)
                      </label>
                      <input
                        type="date"
                        value={stnkFiveYearExpiry}
                        onChange={(e) => setStnkFiveYearExpiry(e.target.value)}
                        className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                        Masa Berlaku SIM C
                      </label>
                      <input
                        type="date"
                        value={simExpiry}
                        onChange={(e) => setSimExpiry(e.target.value)}
                        className="num-mono w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-text-secondary">
                        Estimasi Pajak (Rp)
                      </label>
                      <FormattedNumberInput
                        value={annualTaxEstimate}
                        onChange={setAnnualTaxEstimate}
                        unitType="rp"
                        showReadableHint
                        allowEmpty
                        placeholder="320.000"
                        className="w-full rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-border-studio pt-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-studio px-3.5 py-2 text-xs font-medium text-text-secondary hover:bg-bg-secondary"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-border-studio px-3.5 py-2 text-xs font-medium text-text-secondary hover:bg-bg-secondary"
                >
                  Batal
                </button>
              )}

              {step < 3 ? (
                <button
                  key="btn-next"
                  type="button"
                  onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                  className="inline-flex items-center gap-1 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Lanjut
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  key="btn-submit"
                  type="button"
                  onClick={() => handleQuickSetupSubmit(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  <Check className="h-3.5 w-3.5" />
                  Simpan &amp; Mulai Pantau
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
