"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Database,
  Gauge,
  Moon,
  Pencil,
  Plus,
  Sun,
  Wrench,
} from "lucide-react";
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
  formatDateID,
  getTodayISO,
} from "@/lib/calculations";
import {
  FuelLog,
  MaintenanceComponent,
  RawatMotorStore,
  ServiceLog,
  TripLog,
  Vehicle,
} from "@/types/rawatmotor";
import { OverviewView } from "@/components/OverviewView";
import { ComponentsView } from "@/components/ComponentsView";
import { HistoryAndNotesView } from "@/components/HistoryAndNotesView";
import { VehicleModal } from "@/components/VehicleModal";
import { ServiceRecordModal } from "@/components/ServiceRecordModal";
import { WorkshopHandoffModal } from "@/components/WorkshopHandoffModal";
import { InstallAppButton } from "@/components/InstallAppButton";

type NavTab = "overview" | "components" | "history";

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: typeof Gauge;
}[] = [
  {
    id: "overview",
    label: "Cek & Kondisi",
    shortLabel: "Cek Kondisi",
    icon: Gauge,
  },
  {
    id: "components",
    label: "Semua Komponen",
    shortLabel: "Komponen",
    icon: Wrench,
  },
  {
    id: "history",
    label: "Riwayat & Catatan",
    shortLabel: "Riwayat",
    icon: ClipboardList,
  },
];

export function RawatMotorApp() {
  const [store, setStore] = useState<RawatMotorStore | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [isDark, setIsDark] = useState(false);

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
      setStore(loadStore());
      setIsDark(document.documentElement.classList.contains("dark"));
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
    setActiveTab("overview");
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
    setActiveTab("overview");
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
    <div className="min-h-screen bg-bg-main text-text-primary lg:flex">
      {/* Desktop Fixed Sidebar (248px) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-[248px] lg:flex-col lg:border-r lg:border-border-studio lg:bg-bg-card">
        {/* Brand Identity */}
        <div className="flex items-center justify-between border-b border-border-studio px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-xs font-bold tracking-tight text-white">
              RM
            </div>
            <div>
              <div className="text-sm font-bold leading-tight text-text-primary">
                RawatMotor
              </div>
              <div className="text-[11px] text-text-muted">v1.0 · mrfdl</div>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-border-studio p-1.5 text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
            aria-label="Ubah tema terang atau gelap"
            title={isDark ? "Mode Terang" : "Mode Gelap"}
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Vehicle Switcher */}
        <div className="border-b border-border-studio p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Motor Aktif
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingVehicle(null);
                setReplaceSampleOnSave(false);
                setVehicleModalOpen(true);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
            >
              <Plus className="h-3 w-3" />
              Tambah
            </button>
          </div>

          {store.vehicles.length > 0 && activeVehicle ? (
            <div className="flex items-center gap-1.5">
              <select
                value={activeVehicle.id}
                onChange={(e) =>
                  updateStore((prev) => ({
                    ...prev,
                    activeVehicleId: e.target.value,
                  }))
                }
                aria-label="Pilih motor aktif"
                className="min-w-0 flex-1 rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs font-medium text-text-primary outline-none focus:border-accent"
              >
                {store.vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setEditingVehicle(activeVehicle);
                  setReplaceSampleOnSave(false);
                  setVehicleModalOpen(true);
                }}
                className="rounded-lg border border-border-studio p-1.5 text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                title="Edit motor aktif"
                aria-label="Edit motor aktif"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingVehicle(null);
                setReplaceSampleOnSave(false);
                setVehicleModalOpen(true);
              }}
              className="w-full rounded-lg border border-dashed border-border-studio py-2 text-xs font-medium text-text-secondary hover:border-accent hover:text-accent"
            >
              + Cek Motor Pertama
            </button>
          )}
        </div>

        {/* 3 Core Navigation Menus */}
        <nav className="flex-1 space-y-1 p-3" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? "bg-accent text-white"
                    : "text-text-secondary hover:bg-bg-secondary hover:text-text-primary"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Install PWA + Backup Indicator + mrfdl */}
        <div className="space-y-3 border-t border-border-studio p-4">
          <InstallAppButton />

          <div className="flex items-start gap-2 rounded-lg border border-border-studio bg-bg-main p-2.5">
            <Database className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            <div className="text-[11px] leading-snug">
              <div className="font-semibold text-text-primary">
                Data Lokal Aman
              </div>
              <div className="text-text-muted">
                Cadangan:{" "}
                <span className="num-mono">
                  {store.lastBackupAt
                    ? formatDateID(store.lastBackupAt)
                    : "Belum pernah"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-text-muted">
            <span>Ekosistem utilitas</span>
            <a
              href="https://mrfdl.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-text-primary hover:text-accent"
            >
              mrfdl ↗
            </a>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Top Bar (56px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border-studio bg-bg-card px-3 lg:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent text-[11px] font-bold text-white">
            RM
          </div>
          {store.vehicles.length > 0 && activeVehicle ? (
            <select
              value={activeVehicle.id}
              onChange={(e) =>
                updateStore((prev) => ({
                  ...prev,
                  activeVehicleId: e.target.value,
                }))
              }
              aria-label="Pilih motor aktif"
              className="min-w-0 flex-1 rounded-lg border border-border-studio bg-bg-main px-2.5 py-1.5 text-xs font-medium text-text-primary outline-none focus:border-accent"
            >
              {store.vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-semibold text-text-primary">
              RawatMotor
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <InstallAppButton compact />
          <button
            type="button"
            onClick={() => {
              setEditingVehicle(null);
              setReplaceSampleOnSave(false);
              setVehicleModalOpen(true);
            }}
            className="rounded-lg border border-border-studio p-1.5 text-text-secondary hover:bg-bg-secondary"
            aria-label="Tambah motor baru"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-border-studio p-1.5 text-text-secondary hover:bg-bg-secondary"
            aria-label="Ubah tema"
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 pb-24 lg:ml-[248px] lg:pb-12">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          {/* Demo Mode Banner */}
          {store.hasSampleData && (
            <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 sm:flex-row sm:items-center">
              <div className="text-xs text-text-primary">
                <strong className="font-semibold">Mode Demo:</strong> Anda
                melihat contoh <em>Motor Harian — Matic 125cc</em>. Siap cek
                kondisi motor Anda sendiri dalam 30 detik?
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

          {/* Empty State if no vehicles */}
          {!activeVehicle ? (
            <div className="rounded-xl border border-border-studio bg-bg-card p-8 text-center sm:p-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Wrench className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-lg font-bold text-text-primary">
                Cek Kondisi Motor Anda dalam 30 Detik
              </h1>
              <p className="mx-auto mt-1.5 max-w-md text-xs text-text-muted">
                Pilih tipe motor, masukkan odometer saat ini, dan odometer ganti
                oli terakhir — jadwal seluruh komponen dihitung otomatis.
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
                Mulai Cek Motor Saya
              </button>
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <OverviewView
                  key={activeVehicle.id}
                  vehicle={activeVehicle}
                  evaluations={evaluations}
                  healthScore={healthScore}
                  dailyKm={dailyKm}
                  isDynamicDailyKm={isDynamicDailyKm}
                  onUpdateOdometer={handleUpdateOdometer}
                  onAddTrip={handleAddTrip}
                  onDeleteTrip={handleDeleteTrip}
                  onQuickService={openQuickService}
                  onOpenWorkshopHandoff={() => setWorkshopHandoffOpen(true)}
                  onNavigateToComponents={() => setActiveTab("components")}
                />
              )}

              {activeTab === "components" && (
                <ComponentsView
                  key={activeVehicle.id}
                  evaluations={evaluations}
                  currentOdometer={activeVehicle.currentOdometer}
                  onQuickService={openQuickService}
                  onOpenMultiService={openMultiService}
                  onAddComponent={handleAddComponent}
                  onUpdateComponent={handleUpdateComponent}
                  onDeleteComponent={handleDeleteComponent}
                />
              )}

              {activeTab === "history" && (
                <HistoryAndNotesView
                  key={activeVehicle.id}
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
              )}
            </>
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (3 Core Tabs) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-border-studio bg-bg-card lg:hidden"
        aria-label="Navigasi bawah"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors ${
                active ? "text-accent" : "text-text-muted"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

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
          onOpenServiceRecord={openMultiService}
        />
      )}
    </div>
  );
}
