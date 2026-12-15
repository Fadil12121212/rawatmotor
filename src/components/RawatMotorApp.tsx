"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Moon,
  Plus,
  Sun,
  Wrench,
} from "lucide-react";
import { PAINT_SWATCHES } from "@/lib/presets";
import {
  THEME_KEY,
  createEmptyStore,
  loadStore,
  saveStore,
} from "@/lib/storage";
import {
  calculateDynamicDailyKm,
  calculateFuelSegments,
  calculateHealthScore,
  calculateMonthlyExpenses,
  evaluateComponent,
  getTodayISO,
} from "@/lib/calculations";
import {
  FuelLog,
  MaintenanceComponent,
  PaintColorId,
  RawatMotorStore,
  ServiceLog,
  TripLog,
  Vehicle,
} from "@/types/rawatmotor";
import { GarageDashboard } from "@/components/GarageDashboard";
import { AnatomyExplorer } from "@/components/AnatomyExplorer";
import { TripShareStudio } from "@/components/TripShareStudio";
import { EditorialSections } from "@/components/EditorialSections";
import { HistoryAndNotesView } from "@/components/HistoryAndNotesView";
import { VehicleModal } from "@/components/VehicleModal";
import { ServiceRecordModal } from "@/components/ServiceRecordModal";
import { WorkshopHandoffModal } from "@/components/WorkshopHandoffModal";
import { InstallAppButton } from "@/components/InstallAppButton";

export function RawatMotorApp() {
  const [store, setStore] = useState<RawatMotorStore | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [heroCollapsed, setHeroCollapsed] = useState(false);

  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [replaceSampleOnSave, setReplaceSampleOnSave] = useState(false);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [workshopHandoffOpen, setWorkshopHandoffOpen] = useState(false);
  const [preselectedComponentId, setPreselectedComponentId] = useState<
    string | null
  >(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const loaded = loadStore();
      setStore(loaded);
      setIsDark(document.documentElement.classList.contains("dark"));
      if (!loaded.hasSampleData && loaded.vehicles.length > 0) {
        setHeroCollapsed(true);
      }
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const updateStore = (updater: (prev: RawatMotorStore) => RawatMotorStore) => {
    setStore((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveStore(next);
      return next;
    });
  };

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      window.localStorage.setItem(THEME_KEY, "dark");
    } else {
      document.documentElement.classList.remove("dark");
      window.localStorage.setItem(THEME_KEY, "light");
    }
  };

  const activeVehicle = useMemo(() => {
    if (!store || store.vehicles.length === 0) return null;
    return (
      store.vehicles.find((v) => v.id === store.activeVehicleId) ??
      store.vehicles[0]
    );
  }, [store]);

  const { dailyKm, isDynamic: isDynamicDailyKm } = useMemo(() => {
    if (!activeVehicle) return { dailyKm: 35, isDynamic: false };
    return calculateDynamicDailyKm(activeVehicle);
  }, [activeVehicle]);

  const evaluations = useMemo(() => {
    if (!activeVehicle) return [];
    const today = getTodayISO();
    return activeVehicle.components.map((comp) =>
      evaluateComponent(comp, activeVehicle.currentOdometer, dailyKm, today)
    );
  }, [activeVehicle, dailyKm]);

  const healthScore = useMemo(
    () => calculateHealthScore(evaluations),
    [evaluations]
  );

  const fuelMetrics = useMemo(() => {
    if (!activeVehicle) {
      return { segments: [], averageKmPerLiter: null, averageCostPerKm: null };
    }
    return calculateFuelSegments(activeVehicle.fuelLogs);
  }, [activeVehicle]);

  const monthlyExpenses = useMemo(() => {
    if (!activeVehicle) return [];
    return calculateMonthlyExpenses(activeVehicle, 6);
  }, [activeVehicle]);

  const updateActiveVehicle = (updater: (v: Vehicle) => Vehicle) => {
    if (!activeVehicle) return;
    updateStore((prev) => ({
      ...prev,
      vehicles: prev.vehicles.map((v) =>
        v.id === activeVehicle.id ? updater(v) : v
      ),
    }));
  };

  const handleSelectPaint = (paintId: PaintColorId) => {
    updateActiveVehicle((v) => ({ ...v, paintColor: paintId }));
  };

  const handleSaveVehicle = (saved: Vehicle) => {
    updateStore((prev) => {
      if (replaceSampleOnSave && prev.hasSampleData) {
        return {
          ...prev,
          vehicles: [saved],
          activeVehicleId: saved.id,
          hasSampleData: false,
        };
      }
      const exists = prev.vehicles.some((v) => v.id === saved.id);
      const vehicles = exists
        ? prev.vehicles.map((v) => (v.id === saved.id ? saved : v))
        : [...prev.vehicles, saved];
      return {
        ...prev,
        vehicles,
        activeVehicleId: saved.id,
        hasSampleData: exists ? prev.hasSampleData : false,
      };
    });
    setReplaceSampleOnSave(false);
    setHeroCollapsed(true);
  };

  const handleUpdateOdometer = (newOdometer: number, note?: string) => {
    const today = getTodayISO();
    updateActiveVehicle((v) => ({
      ...v,
      currentOdometer: newOdometer,
      odometerHistory: [
        ...v.odometerHistory,
        {
          id: `odo-${Date.now().toString(36)}`,
          date: today,
          odometer: newOdometer,
          note,
        },
      ],
    }));
  };

  const handleSaveServiceLog = (
    log: ServiceLog,
    updatedComponentIds: string[]
  ) => {
    updateActiveVehicle((v) => ({
      ...v,
      currentOdometer: Math.max(v.currentOdometer, log.odometer),
      serviceLogs: [log, ...v.serviceLogs],
      components: v.components.map((comp) =>
        updatedComponentIds.includes(comp.id)
          ? {
              ...comp,
              lastServiceKm: log.odometer,
              lastServiceDate: log.date,
            }
          : comp
      ),
    }));
  };

  const handleAddComponent = (comp: MaintenanceComponent) => {
    updateActiveVehicle((v) => ({
      ...v,
      components: [...v.components, comp],
    }));
  };

  const handleUpdateComponent = (comp: MaintenanceComponent) => {
    updateActiveVehicle((v) => ({
      ...v,
      components: v.components.map((c) => (c.id === comp.id ? comp : c)),
    }));
  };

  const handleDeleteComponent = (componentId: string) => {
    updateActiveVehicle((v) => ({
      ...v,
      components: v.components.filter((c) => c.id !== componentId),
    }));
  };

  const handleDeleteServiceLog = (logId: string) => {
    updateActiveVehicle((v) => ({
      ...v,
      serviceLogs: v.serviceLogs.filter((l) => l.id !== logId),
    }));
  };

  const handleAddFuelLog = (log: FuelLog) => {
    updateActiveVehicle((v) => ({
      ...v,
      currentOdometer: Math.max(v.currentOdometer, log.odometer),
      fuelLogs: [...v.fuelLogs, log],
    }));
  };

  const handleDeleteFuelLog = (logId: string) => {
    updateActiveVehicle((v) => ({
      ...v,
      fuelLogs: v.fuelLogs.filter((l) => l.id !== logId),
    }));
  };

  const handleAddTrip = (trip: TripLog) => {
    updateActiveVehicle((v) => ({
      ...v,
      currentOdometer: Math.max(v.currentOdometer, trip.endOdometer),
      tripLogs: [trip, ...(v.tripLogs ?? [])],
      odometerHistory: [
        ...v.odometerHistory,
        {
          id: `odo-${trip.id}`,
          date: trip.date,
          odometer: Math.max(v.currentOdometer, trip.endOdometer),
          note: `Trip: ${trip.title} (+${trip.distanceKm} km)`,
        },
      ],
    }));
  };

  const handleDeleteTrip = (tripId: string) => {
    updateActiveVehicle((v) => ({
      ...v,
      tripLogs: (v.tripLogs ?? []).filter((t) => t.id !== tripId),
    }));
  };

  const handleExportBackup = () => {
    if (!store) return;
    const today = getTodayISO();
    const updated = { ...store, lastBackupAt: today };
    setStore(updated);
    saveStore(updated);

    const blob = new Blob([JSON.stringify(updated, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rawatmotor-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (imported: RawatMotorStore) => {
    const next: RawatMotorStore = {
      ...imported,
      activeVehicleId:
        imported.activeVehicleId ?? imported.vehicles[0]?.id ?? null,
    };
    setStore(next);
    saveStore(next);
  };

  const handleClearSampleOrReset = () => {
    const empty = createEmptyStore();
    setStore(empty);
    saveStore(empty);
    setHeroCollapsed(false);
  };

  const openQuickService = (componentId: string) => {
    setPreselectedComponentId(componentId);
    setServiceModalOpen(true);
  };

  const openMultiService = () => {
    setPreselectedComponentId(null);
    setServiceModalOpen(true);
  };

  if (!store) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-main">
        <div className="text-xs font-medium text-text-muted">
          Memuat RawatMotor...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      {/* Unified Top Navbar (56px) */}
      <header className="sticky top-0 z-40 h-14 border-b border-border-studio bg-bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Logo */}
          <a href="#" className="flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-xs font-extrabold tracking-tight text-white">
              RM
            </div>
            <span className="text-sm font-extrabold tracking-tight text-text-primary">
              RawatMotor
            </span>
          </a>

          {/* Quick Section Navigation (Desktop) */}
          <nav
            className="hidden items-center gap-5 text-xs font-semibold text-text-secondary md:flex"
            aria-label="Navigasi utama"
          >
            <a href="#garasi-saya" className="hover:text-text-primary">
              Garasi Saya
            </a>
            <a href="#jelajahi-anatomi" className="hover:text-text-primary">
              Jelajahi Anatomi
            </a>
            <a href="#trip-studio" className="hover:text-text-primary">
              Trip &amp; Struk PNG
            </a>
            <a href="#interval-faq" className="hover:text-text-primary">
              Interval &amp; FAQ
            </a>
            {activeVehicle && (
              <button
                type="button"
                onClick={() => setWorkshopHandoffOpen(true)}
                className="inline-flex items-center gap-1 text-accent hover:underline"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                Mode Bengkel
              </button>
            )}
          </nav>

          {/* Paint Match + Install + Theme */}
          <div className="flex items-center gap-2">
            {activeVehicle && (
              <div
                className="hidden items-center gap-1 rounded-lg border border-border-studio bg-bg-main px-2 py-1 sm:flex"
                role="radiogroup"
                aria-label="Paint Match warna motor"
              >
                {PAINT_SWATCHES.map((sw) => {
                  const selected =
                    (activeVehicle.paintColor ?? "teal") === sw.id;
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => handleSelectPaint(sw.id)}
                      title={`Paint Match: ${sw.label}`}
                      aria-label={`Warna ${sw.label}`}
                      aria-checked={selected}
                      role="radio"
                      className={`h-4 w-4 rounded-full border transition-transform ${
                        selected
                          ? "scale-110 border-text-primary ring-2 ring-accent/30"
                          : "border-black/15 hover:scale-105"
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  );
                })}
              </div>
            )}

            <InstallAppButton compact />

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-border-studio p-1.5 text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
              aria-label="Ubah tema terang atau gelap"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {/* Demo Mode Banner */}
        {store.hasSampleData && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 sm:flex-row sm:items-center">
            <div className="text-xs text-text-primary">
              <strong className="font-semibold">Mode Demo:</strong> Anda
              melihat contoh <em>Motor Harian — Matic 125cc</em>. Cek motormu
              sendiri dalam 30 detik.
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingVehicle(null);
                setReplaceSampleOnSave(true);
                setVehicleModalOpen(true);
              }}
              className="shrink-0 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              Isi Data Motor Saya
            </button>
          </div>
        )}

        {/* Bagian A: Editorial Hero (Collapsible) */}
        <section className="rounded-2xl border border-border-studio bg-bg-card px-6 py-6 sm:px-8 sm:py-8">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-full border border-border-studio bg-bg-main px-3 py-1 text-[11px] font-semibold text-text-secondary">
              Aplikasi perawatan motor · Web &amp; PWA Offline
            </span>
            {activeVehicle && (
              <button
                type="button"
                onClick={() => setHeroCollapsed((p) => !p)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-text-muted hover:text-text-primary"
              >
                {heroCollapsed ? "Tampilkan Hero" : "Ciutkan"}
                {heroCollapsed ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>

          {!heroCollapsed && (
            <div className="mt-4 max-w-3xl">
              <h1 className="editorial-heading text-3xl font-extrabold text-text-primary sm:text-5xl">
                Kenali tiap komponen. Tenang tiap perjalanan.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                RawatMotor memantau setiap komponen motormu — oli, filter, rem,
                CVT, ban — dan mengingatkan sebelum servis jatuh tempo.
                Perjalanan terhitung otomatis. Siap ditunjukkan ke montir.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="#garasi-saya"
                  className="rounded-lg bg-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-accent-hover"
                >
                  Buka Garasi Motor
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setEditingVehicle(null);
                    setReplaceSampleOnSave(store.hasSampleData);
                    setVehicleModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-studio bg-bg-main px-5 py-2.5 text-xs font-bold text-text-primary hover:bg-bg-secondary"
                >
                  <Plus className="h-4 w-4 text-accent" />
                  Setup Motor 30 Detik
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Empty State or Full Active Garage */}
        {!activeVehicle ? (
          <div
            id="garasi-saya"
            className="rounded-2xl border border-border-studio bg-bg-card p-10 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Wrench className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-text-primary">
              Garasi Anda Masih Kosong
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-text-muted">
              Mulai setup 30 detik untuk membuat jadwal perawatan otomatis sesuai
              tipe motor Anda.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingVehicle(null);
                setReplaceSampleOnSave(false);
                setVehicleModalOpen(true);
              }}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2.5 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              <Plus className="h-4 w-4" />
              Setup Motor 30 Detik
            </button>
          </div>
        ) : (
          <>
            {/* Bagian A2: Main 2-Column Garage Dashboard + 3-Size Widget */}
            <GarageDashboard
              key={activeVehicle.id}
              vehicles={store.vehicles}
              activeVehicle={activeVehicle}
              evaluations={evaluations}
              healthScore={healthScore}
              dailyKm={dailyKm}
              isDynamicDailyKm={isDynamicDailyKm}
              onSelectVehicle={(id) =>
                updateStore((prev) => ({ ...prev, activeVehicleId: id }))
              }
              onAddVehicle={() => {
                setEditingVehicle(null);
                setReplaceSampleOnSave(false);
                setVehicleModalOpen(true);
              }}
              onEditVehicle={() => {
                setEditingVehicle(activeVehicle);
                setReplaceSampleOnSave(false);
                setVehicleModalOpen(true);
              }}
              onUpdateOdometer={handleUpdateOdometer}
              onQuickService={openQuickService}
              onOpenWorkshopHandoff={() => setWorkshopHandoffOpen(true)}
              onAddComponent={handleAddComponent}
              onUpdateComponent={handleUpdateComponent}
              onDeleteComponent={handleDeleteComponent}
            />

            {/* Bagian B: Interactive X-Ray Anatomy Explorer */}
            <AnatomyExplorer
              evaluations={evaluations}
              paintColor={activeVehicle.paintColor}
              onQuickService={openQuickService}
            />

            {/* Bagian C: Trip Logger & 6-Format Share Studio */}
            <TripShareStudio
              key={`trip-${activeVehicle.id}`}
              vehicle={activeVehicle}
              evaluations={evaluations}
              onAddTrip={handleAddTrip}
              onDeleteTrip={handleDeleteTrip}
            />

            {/* Riwayat Servis, Catatan BBM km/L & Backup JSON */}
            <section id="riwayat-catatan">
              <HistoryAndNotesView
                key={`hist-${activeVehicle.id}`}
                vehicle={activeVehicle}
                evaluations={evaluations}
                healthScore={healthScore}
                segments={fuelMetrics.segments}
                averageKmPerLiter={fuelMetrics.averageKmPerLiter}
                averageCostPerKm={fuelMetrics.averageCostPerKm}
                monthlyExpenses={monthlyExpenses}
                store={store}
                onOpenMultiService={openMultiService}
                onDeleteServiceLog={handleDeleteServiceLog}
                onAddTrip={handleAddTrip}
                onDeleteTrip={handleDeleteTrip}
                onAddFuelLog={handleAddFuelLog}
                onDeleteFuelLog={handleDeleteFuelLog}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
                onClearSampleOrReset={handleClearSampleOrReset}
              />
            </section>
          </>
        )}

        {/* Bagian E: Empathy Story, Interval Reference Table & FAQ */}
        <EditorialSections />
      </main>

      {/* Footer */}
      <footer className="border-t border-border-studio bg-bg-card py-6 text-center text-xs text-text-muted">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>
            <strong className="text-text-primary">RawatMotor</strong> · Utilitas
            Perawatan Sepeda Motor Offline-First
          </span>
          <a
            href="https://mrfdl.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-text-primary hover:text-accent"
          >
            Dibangun oleh mrfdl ↗
          </a>
        </div>
      </footer>

      {/* Modals */}
      {vehicleModalOpen && (
        <VehicleModal
          key={editingVehicle?.id ?? "new-vehicle"}
          open={vehicleModalOpen}
          onClose={() => {
            setVehicleModalOpen(false);
            setReplaceSampleOnSave(false);
          }}
          onSave={handleSaveVehicle}
          initialVehicle={editingVehicle}
        />
      )}

      {serviceModalOpen && activeVehicle && (
        <ServiceRecordModal
          key={`${activeVehicle.id}-${preselectedComponentId ?? "multi"}`}
          open={serviceModalOpen}
          onClose={() => setServiceModalOpen(false)}
          components={activeVehicle.components}
          currentOdometer={activeVehicle.currentOdometer}
          preselectedComponentId={preselectedComponentId}
          onSave={handleSaveServiceLog}
        />
      )}

      {workshopHandoffOpen && activeVehicle && (
        <WorkshopHandoffModal
          open={workshopHandoffOpen}
          onClose={() => setWorkshopHandoffOpen(false)}
          vehicle={activeVehicle}
          evaluations={evaluations}
          dailyKm={dailyKm}
          onSaveServiceLog={handleSaveServiceLog}
        />
      )}
    </div>
  );
}
