"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Gauge,
  HelpCircle,
  Moon,
  Plus,
  Receipt,
  RefreshCw,
  ScanLine,
  SlidersHorizontal,
  Sun,
  WifiOff,
  Wrench,
} from "lucide-react";
import {
  AppMode,
  THEME_KEY,
  getActiveMode,
  loadDemoStore,
  loadStore,
  loadUserStore,
  resetDemoStore,
  saveStoreForTabMode,
  saveUserStore,
  setActiveMode,
  shouldRemindBackup,
} from "@/lib/storage";
import { ensureCanvasFontsLoaded } from "@/lib/shareCardCanvas";
import { BIKE_MODELS } from "@/lib/bikeModels";
import {
  deleteBikePhoto,
  loadBikePhoto,
  saveBikePhoto,
} from "@/lib/photoStorage";
import {
  calculateAdaptiveDailyKm,
  calculateFuelSegments,
  calculateHealthSummary,
  evaluateComponent,
  getTodayISO,
} from "@/lib/calculations";
import {
  FuelLog,
  MaintenanceComponent,
  PaintColorId,
  PinPosition,
  RawatMotorStore,
  ServiceLog,
  TripLog,
  Vehicle,
} from "@/types/rawatmotor";
import { BrandLogo } from "@/components/BrandLogo";
import { GarageDashboard } from "@/components/GarageDashboard";
import { AnatomyExplorer } from "@/components/AnatomyExplorer";
import { TripShareStudio } from "@/components/TripShareStudio";
import { VehicleModal } from "@/components/VehicleModal";
import { ServiceRecordModal } from "@/components/ServiceRecordModal";
import { WorkshopHandoffModal } from "@/components/WorkshopHandoffModal";
import { MotorGuideModal } from "@/components/MotorGuideModal";
import { PhotoUploadModal } from "@/components/PhotoUploadModal";
import { InstallAppButton } from "@/components/InstallAppButton";

type MainTab = "garasi" | "anatomi" | "struk";

const TABS: {
  id: MainTab;
  label: string;
  icon: typeof Gauge;
}[] = [
  { id: "garasi", label: "Garasi", icon: Gauge },
  { id: "anatomi", label: "Anatomi", icon: ScanLine },
  { id: "struk", label: "Struk", icon: Receipt },
];

export function RawatMotorApp({
  introSlot,
}: {
  introSlot?: React.ReactNode;
} = {}) {
  const [store, setStore] = useState<RawatMotorStore | null>(null);
  const [mode, setMode] = useState<AppMode>("demo");
  const [activeTab, setActiveTab] = useState<MainTab>("garasi");
  const [isDark, setIsDark] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [swWaitingWorker, setSwWaitingWorker] = useState<ServiceWorker | null>(
    null
  );
  const userTriggeredUpdateRef = useRef(false);
  const [demoPhotoNotice, setDemoPhotoNotice] = useState(false);

  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [replaceSampleOnSave, setReplaceSampleOnSave] = useState(false);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [workshopHandoffOpen, setWorkshopHandoffOpen] = useState(false);
  const [intervalGuideOpen, setIntervalGuideOpen] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [bikePhotos, setBikePhotos] = useState<Record<string, string | null>>(
    {}
  );
  const [preselectedComponentId, setPreselectedComponentId] = useState<
    string | null
  >(null);
  const [preselectedModelId, setPreselectedModelId] = useState<string | null>(
    null
  );

  useEffect(() => {
    const syncFromStorage = () => {
      const currentMode = getActiveMode();
      const fresh = loadStore();
      setMode(currentMode);
      setStore(fresh);
      setIsDark(document.documentElement.classList.contains("dark"));
      setBikePhotos({});
      setDemoPhotoNotice(false);
    };

    const handleModelQueryParam = () => {
      const params = new URLSearchParams(window.location.search);
      const modelSlug = params.get("model")?.trim();
      const startSetup = params.get("mulai") === "1";
      if (!modelSlug && !startSetup) return;

      const matched = modelSlug
        ? BIKE_MODELS.find((m) => m.id === modelSlug)
        : null;

      params.delete("model");
      params.delete("mulai");
      const nextSearch = params.toString();
      const cleanUrl = `${window.location.pathname}${
        nextSearch ? `?${nextSearch}` : ""
      }${window.location.hash}`;
      window.history.replaceState(null, "", cleanUrl);

      if (modelSlug && !matched) return;
      if (getActiveMode() === "demo") {
        setActiveMode("user");
        const userStore = loadUserStore();
        setMode("user");
        setStore(userStore);
      }
      setEditingVehicle(null);
      setReplaceSampleOnSave(false);
      setPreselectedModelId(matched ? matched.id : null);
      setVehicleModalOpen(true);
    };

    const frame = window.requestAnimationFrame(() => {
      syncFromStorage();
      handleModelQueryParam();
    });
    window.addEventListener("rawatmotor-storage-updated", syncFromStorage);

    // Online / offline indicator
    const syncOnline = () => setIsOnline(navigator.onLine);
    window.requestAnimationFrame(syncOnline);
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);

    // Pre-warm canvas fonts at idle when online so offline PNG keeps native typography
    let idleTimer: number | null = null;
    if (navigator.onLine) {
      idleTimer = window.setTimeout(() => {
        void ensureCanvasFontsLoaded();
      }, 1200);
    }

    // Service Worker: ONLY register in production; unregister & clean in dev
    let onControllerChange: (() => void) | null = null;
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        onControllerChange = () => {
          if (userTriggeredUpdateRef.current) {
            window.location.reload();
          }
        };
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          onControllerChange
        );

        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => {
            if (reg.waiting && navigator.serviceWorker.controller) {
              setSwWaitingWorker(reg.waiting);
            }
            reg.addEventListener("updatefound", () => {
              const installing = reg.installing;
              if (!installing) return;
              installing.addEventListener("statechange", () => {
                if (
                  installing.state === "installed" &&
                  navigator.serviceWorker.controller
                ) {
                  setSwWaitingWorker(installing);
                }
              });
            });
          })
          .catch(() => {});
      } else {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister())))
          .catch(() => {});
        if ("caches" in window) {
          caches
            .keys()
            .then((keys) =>
              Promise.all(
                keys
                  .filter((k) => k.startsWith("rawatmotor-"))
                  .map((k) => caches.delete(k))
              )
            )
            .catch(() => {});
        }
      }
    }

    return () => {
      window.cancelAnimationFrame(frame);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      window.removeEventListener("rawatmotor-storage-updated", syncFromStorage);
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
      if ("serviceWorker" in navigator && onControllerChange) {
        navigator.serviceWorker.removeEventListener(
          "controllerchange",
          onControllerChange
        );
      }
    };
  }, []);

  const updateStore = (updater: (prev: RawatMotorStore) => RawatMotorStore) => {
    setStore((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveStoreForTabMode(mode, next);
      return next;
    });
  };

  const handleSwitchToUserMode = () => {
    setActiveMode("user");
    const userStore = loadUserStore();
    setMode("user");
    setStore(userStore);
    setDemoPhotoNotice(false);
    if (userStore.vehicles.length === 0) {
      setEditingVehicle(null);
      setReplaceSampleOnSave(false);
      setVehicleModalOpen(true);
    }
  };

  const handleSwitchToDemoMode = () => {
    setActiveMode("demo");
    const demoStore = loadDemoStore();
    setMode("demo");
    setStore(demoStore);
    setDemoPhotoNotice(false);
    setActiveTab("garasi");
  };

  const handleResetDemo = () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Reset data contoh Mode Demo ke kondisi awal?")
    ) {
      return;
    }
    const freshDemo = resetDemoStore();
    setMode("demo");
    setStore(freshDemo);
    setDemoPhotoNotice(false);
  };

  const handleOpenPhotoModal = () => {
    if (mode === "demo") {
      setDemoPhotoNotice(true);
      return;
    }
    setDemoPhotoNotice(false);
    setPhotoModalOpen(true);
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

  useEffect(() => {
    if (!activeVehicle) return;
    let cancelled = false;
    loadBikePhoto(activeVehicle.id).then((url) => {
      if (!cancelled) {
        setBikePhotos((prev) => ({ ...prev, [activeVehicle.id]: url }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeVehicle]);

  const activePhotoUrl = activeVehicle
    ? bikePhotos[activeVehicle.id] ?? null
    : null;

  const { dailyKm, isFromFuelLogs } = useMemo(() => {
    if (!activeVehicle) return { dailyKm: 35, isFromFuelLogs: false };
    return calculateAdaptiveDailyKm(
      activeVehicle.fuelLogs,
      activeVehicle.dailyKmFallback
    );
  }, [activeVehicle]);

  const evaluations = useMemo(() => {
    if (!activeVehicle) return [];
    const today = getTodayISO();
    return activeVehicle.components.map((comp) =>
      evaluateComponent(
        comp,
        activeVehicle.currentOdometer,
        dailyKm,
        today,
        activeVehicle
      )
    );
  }, [activeVehicle, dailyKm]);

  const healthSummary = useMemo(
    () => calculateHealthSummary(evaluations),
    [evaluations]
  );

  const healthScore = healthSummary.score ?? 100;

  const fuelMetrics = useMemo(() => {
    if (!activeVehicle) {
      return { segments: [], averageKmPerLiter: null, averageCostPerKm: null };
    }
    return calculateFuelSegments(activeVehicle.fuelLogs);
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

  const handleRenewStnk = () => {
    const addYearsISO = (iso: string, years: number): string => {
      const d = new Date(`${iso}T00:00:00`);
      if (Number.isNaN(d.getTime())) return iso;
      d.setFullYear(d.getFullYear() + years);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    const todayMs = new Date(`${getTodayISO()}T00:00:00`).getTime();
    const MS_DAY = 1000 * 60 * 60 * 24;

    updateActiveVehicle((v) => {
      const nextAnnual = v.stnkAnnualExpiry
        ? addYearsISO(v.stnkAnnualExpiry, 1)
        : undefined;
      let nextFiveYr = v.stnkFiveYearExpiry;
      if (v.stnkFiveYearExpiry) {
        const fiveMs = new Date(`${v.stnkFiveYearExpiry}T00:00:00`).getTime();
        const fiveDays = Math.round((fiveMs - todayMs) / MS_DAY);
        if (fiveDays <= 30 || v.stnkFiveYearExpiry === v.stnkAnnualExpiry) {
          nextFiveYr = addYearsISO(v.stnkFiveYearExpiry, 5);
        }
      }
      return {
        ...v,
        stnkAnnualExpiry: nextAnnual,
        stnkFiveYearExpiry: nextFiveYr,
      };
    });
  };

  const handleSavePinPosition = (areaId: string, pos: PinPosition) => {
    updateActiveVehicle((v) => ({
      ...v,
      pinPositions: {
        ...(v.pinPositions ?? {}),
        [areaId]: pos,
      },
    }));
  };

  const handleSavePhoto = async (
    dataUrl: string,
    detectedPaint?: PaintColorId
  ) => {
    if (!activeVehicle) return;
    await saveBikePhoto(activeVehicle.id, dataUrl);
    setBikePhotos((prev) => ({ ...prev, [activeVehicle.id]: dataUrl }));
    if (detectedPaint) {
      handleSelectPaint(detectedPaint);
    }
  };

  const handleDeletePhoto = async () => {
    if (!activeVehicle) return;
    await deleteBikePhoto(activeVehicle.id);
    setBikePhotos((prev) => ({ ...prev, [activeVehicle.id]: null }));
  };

  const handleSaveVehicle = (saved: Vehicle) => {
    if (mode === "demo" && replaceSampleOnSave) {
      setActiveMode("user");
      const existingUser = loadUserStore();
      const nextUser: RawatMotorStore = {
        ...existingUser,
        vehicles: [...existingUser.vehicles, saved],
        activeVehicleId: saved.id,
        hasSampleData: false,
      };
      saveUserStore(nextUser);
      setMode("user");
      setStore(nextUser);
      setReplaceSampleOnSave(false);
      setActiveTab("garasi");
      return;
    }
    updateStore((prev) => {
      const exists = prev.vehicles.some((v) => v.id === saved.id);
      const vehicles = exists
        ? prev.vehicles.map((v) => (v.id === saved.id ? saved : v))
        : [...prev.vehicles, saved];
      return {
        ...prev,
        vehicles,
        activeVehicleId: saved.id,
      };
    });
    setReplaceSampleOnSave(false);
    setActiveTab("garasi");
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
              hasServiceHistory: true,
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

  const handleUpdateComponentInterval = (
    componentId: string,
    intervalKm: number,
    intervalMonths: number
  ) => {
    updateActiveVehicle((v) => ({
      ...v,
      components: v.components.map((c) =>
        c.id === componentId
          ? {
              ...c,
              defaultIntervalKm: c.defaultIntervalKm ?? c.intervalKm,
              defaultIntervalMonths:
                c.defaultIntervalMonths ?? c.intervalMonths,
              intervalKm: Math.max(100, Math.round(intervalKm)),
              intervalMonths: Math.max(1, Math.round(intervalMonths)),
            }
          : c
      ),
    }));
  };

  const handleDeleteComponent = (componentId: string) => {
    updateActiveVehicle((v) => ({
      ...v,
      components: v.components.filter((c) => c.id !== componentId),
    }));
  };

  const handleAddFuelLog = (log: FuelLog) => {
    const effectiveOdo = log.odometerKm ?? log.odometer;
    updateActiveVehicle((v) => ({
      ...v,
      currentOdometer: Math.max(v.currentOdometer, effectiveOdo),
      fuelLogs: [...v.fuelLogs, log],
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

  const handleDeleteServiceLog = (logId: string) => {
    updateActiveVehicle((v) => ({
      ...v,
      serviceLogs: v.serviceLogs.filter((s) => s.id !== logId),
    }));
  };

  const handleDeleteFuelLog = (logId: string) => {
    updateActiveVehicle((v) => ({
      ...v,
      fuelLogs: v.fuelLogs.filter((f) => f.id !== logId),
    }));
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    await deleteBikePhoto(vehicleId);
    setBikePhotos((prev) => {
      const next = { ...prev };
      delete next[vehicleId];
      return next;
    });
    updateStore((prev) => {
      const remaining = prev.vehicles.filter((v) => v.id !== vehicleId);
      const nextActive =
        prev.activeVehicleId === vehicleId
          ? remaining[0]?.id ?? null
          : prev.activeVehicleId;
      return {
        ...prev,
        vehicles: remaining,
        activeVehicleId: nextActive,
      };
    });
  };

  const openQuickService = (componentId: string) => {
    setPreselectedComponentId(componentId);
    setServiceModalOpen(true);
  };

  const anyModalOpen =
    vehicleModalOpen ||
    serviceModalOpen ||
    workshopHandoffOpen ||
    intervalGuideOpen ||
    photoModalOpen;

  const handleApplySwUpdate = () => {
    if (!swWaitingWorker) return;
    userTriggeredUpdateRef.current = true;
    swWaitingWorker.postMessage({ type: "SKIP_WAITING" });
  };

  if (!store) {
    if (introSlot) {
      return <>{introSlot}</>;
    }
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-main">
        <div className="text-xs font-medium text-text-muted">RawatMotor</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      {/* Top Navbar: Desktop (60px) & Mobile (56px) */}
      <header className="sticky top-0 z-40 border-b border-[#DCD9D0] bg-[#F5F4F0]/90 backdrop-blur-md dark:border-[#2E2C28] dark:bg-[#121110]/90">
        {/* Desktop Header */}
        <div className="mx-auto hidden h-[60px] max-w-6xl gap-3 px-6 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
          <div className="flex shrink-0 items-center justify-self-start">
            <BrandLogo />
          </div>

          <nav
            className="flex shrink-0 justify-self-center rounded-full border border-border-studio bg-bg-card p-1"
            aria-label="Navigasi utama"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap rounded-full px-4 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#0F766E] text-white"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-2 justify-self-end">
            {!isOnline && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D97706]/40 bg-[#D97706]/10 px-3 py-1 text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
                <WifiOff className="h-3 w-3 shrink-0" />
                <span>Offline · data tersimpan di perangkat</span>
              </span>
            )}
            {activeVehicle && (
              <button
                type="button"
                onClick={() => setWorkshopHandoffOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#115E59]"
              >
                <Wrench className="h-3.5 w-3.5 shrink-0" />
                <span>Mode Bengkel</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIntervalGuideOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-studio bg-bg-main text-text-secondary transition-colors hover:border-accent hover:text-text-primary"
              aria-label="Panduan Interval"
              title="Panduan Dunia Motor"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <InstallAppButton iconOnly />

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-studio bg-bg-main text-text-secondary transition-colors hover:border-accent hover:text-text-primary"
              aria-label="Ubah tema"
              title={isDark ? "Mode Terang" : "Mode Gelap"}
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Header (56px) */}
        <div className="flex h-14 items-center justify-between gap-2 px-4 md:hidden">
          <div className="flex shrink-0 items-center">
            <BrandLogo />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {!isOnline && (
              <span
                title="Offline · data tersimpan di perangkat"
                className="inline-flex h-8 items-center gap-1 rounded-full border border-[#D97706]/40 bg-[#D97706]/10 px-2 text-[10px] font-semibold text-[#B45309] dark:text-[#FBBF24]"
              >
                <WifiOff className="h-3 w-3 shrink-0" />
                <span>Offline</span>
              </span>
            )}
            {activeVehicle && (
              <button
                type="button"
                onClick={() => setWorkshopHandoffOpen(true)}
                aria-label="Buka Mode Bengkel"
                className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0F766E] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#115E59]"
              >
                <Wrench className="h-3.5 w-3.5 shrink-0" />
                <span>Bengkel</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIntervalGuideOpen(true)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-studio bg-bg-main text-text-secondary"
              aria-label="Panduan Dunia Motor"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-studio bg-bg-main text-text-secondary"
              aria-label="Ubah tema"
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
      <main className="mx-auto max-w-6xl space-y-4 px-4 py-4 pb-24 sm:px-6 md:pb-8">
        {swWaitingWorker && !anyModalOpen && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#0F766E]/35 bg-[#0F766E]/10 px-4 py-2 text-xs">
            <span className="font-semibold text-text-primary">
              Versi baru tersedia · Muat ulang
            </span>
            <button
              type="button"
              onClick={handleApplySwUpdate}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#115E59]"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Muat ulang</span>
            </button>
          </div>
        )}
        {/* Compact Sub-Header: Vehicle Switcher + Demo Mode Chip */}
        {(store.vehicles.length > 0 || store.hasSampleData) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {store.vehicles.length > 0 && activeVehicle ? (
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <select
                  value={activeVehicle.id}
                  onChange={(e) =>
                    updateStore((prev) => ({
                      ...prev,
                      activeVehicleId: e.target.value,
                    }))
                  }
                  aria-label="Pilih motor aktif"
                  className="min-h-[44px] max-w-[180px] truncate rounded-full border border-border-studio bg-bg-card px-3.5 py-1.5 text-xs font-semibold text-text-primary outline-none focus:border-accent sm:max-w-[240px] md:min-h-0"
                >
                  {store.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} · {v.plateNumber}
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
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border-studio bg-bg-card text-text-secondary hover:border-accent hover:text-text-primary md:h-8 md:w-8"
                  aria-label="Atur motor"
                  title="Atur Motor"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingVehicle(null);
                    setReplaceSampleOnSave(false);
                    setVehicleModalOpen(true);
                  }}
                  aria-label="Tambah motor baru"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-border-studio bg-bg-card px-3 py-1.5 text-xs font-semibold text-accent hover:border-accent md:min-h-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Motor</span>
                </button>
              </div>
            ) : (
              <div />
            )}

            {mode === "demo" ? (
              <div className="flex flex-wrap items-center gap-2 rounded-full border border-[#0F766E]/30 bg-[#0F766E]/10 py-1 pl-3 pr-1">
                <span className="text-xs font-semibold text-text-primary">
                  Ini data contoh
                </span>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="rounded-full border border-border-studio bg-bg-card px-2.5 py-1 text-[11px] font-semibold text-text-secondary hover:text-text-primary"
                >
                  Reset Demo
                </button>
                <button
                  type="button"
                  onClick={handleSwitchToUserMode}
                  className="rounded-full bg-[#0F766E] px-3 py-1 text-xs font-semibold text-white hover:bg-[#115E59]"
                >
                  Isi Data Motor Saya
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSwitchToDemoMode}
                className="rounded-full border border-border-studio bg-bg-card px-3 py-1.5 text-xs font-semibold text-text-secondary hover:border-accent hover:text-text-primary"
              >
                Buka Mode Demo
              </button>
            )}
          </div>
        )}

        {demoPhotoNotice && mode === "demo" && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D97706]/35 bg-[#D97706]/10 px-4 py-2 text-xs font-medium text-text-primary">
            <span>
              Unggah foto dinonaktifkan di Mode Demo. Keluar dari Mode Demo
              untuk mengunggah foto motor Anda.
            </span>
            <button
              type="button"
              onClick={() => setDemoPhotoNotice(false)}
              className="shrink-0 font-bold text-text-secondary hover:text-text-primary"
            >
              Tutup
            </button>
          </div>
        )}

        {!activeVehicle ? (
          <div className="space-y-3 rounded-2xl border border-border-studio bg-bg-card p-10 text-center">
            <p className="text-sm font-medium text-text-secondary">
              Belum ada motor tersimpan di perangkat ini.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingVehicle(null);
                  setReplaceSampleOnSave(false);
                  setVehicleModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#115E59]"
              >
                <Plus className="h-4 w-4" />
                Setup Motor 30 Detik
              </button>
              <button
                type="button"
                onClick={handleSwitchToDemoMode}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-studio bg-bg-main px-4 py-2.5 text-xs font-semibold text-text-secondary hover:text-text-primary"
              >
                Lihat Mode Demo
              </button>
            </div>
          </div>
        ) : (
          <>
            {activeTab === "garasi" && (
              <GarageDashboard
                key={activeVehicle.id}
                activeVehicle={activeVehicle}
                evaluations={evaluations}
                healthScore={healthScore}
                healthSummary={healthSummary}
                dailyKm={dailyKm}
                isAdaptiveFuelDailyKm={isFromFuelLogs}
                photoDataUrl={mode === "demo" ? null : activePhotoUrl}
                onOpenPhotoModal={handleOpenPhotoModal}
                onOpenEditVehicle={() => {
                  setEditingVehicle(activeVehicle);
                  setReplaceSampleOnSave(false);
                  setVehicleModalOpen(true);
                }}
                onRenewStnk={handleRenewStnk}
                onSelectPaint={handleSelectPaint}
                onUpdateOdometer={handleUpdateOdometer}
                onQuickService={openQuickService}
                onAddComponent={handleAddComponent}
                onUpdateComponent={handleUpdateComponent}
                onUpdateComponentInterval={handleUpdateComponentInterval}
                onDeleteComponent={handleDeleteComponent}
              />
            )}

            {activeTab === "anatomi" && (
              <AnatomyExplorer
                vehicle={activeVehicle}
                evaluations={evaluations}
                photoDataUrl={mode === "demo" ? null : activePhotoUrl}
                onOpenPhotoModal={handleOpenPhotoModal}
                onSavePinPosition={handleSavePinPosition}
                onQuickService={openQuickService}
                onUpdateComponentInterval={handleUpdateComponentInterval}
                onAddComponent={handleAddComponent}
                onUpdateComponent={handleUpdateComponent}
                onDeleteComponent={handleDeleteComponent}
              />
            )}

            {activeTab === "struk" && (
              <TripShareStudio
                key={`trip-${activeVehicle.id}`}
                vehicle={activeVehicle}
                allVehicles={store.vehicles}
                evaluations={evaluations}
                bikePhotoDataUrl={mode === "demo" ? null : activePhotoUrl}
                isDemoMode={mode === "demo"}
                averageKmPerLiter={fuelMetrics.averageKmPerLiter}
                averageCostPerKm={fuelMetrics.averageCostPerKm}
                lastBackupAt={store.lastBackupAt}
                backupReminderActive={shouldRemindBackup(store)}
                onAddTrip={handleAddTrip}
                onDeleteTrip={handleDeleteTrip}
                onAddFuelLog={handleAddFuelLog}
                onDeleteServiceLog={handleDeleteServiceLog}
                onDeleteFuelLog={handleDeleteFuelLog}
              />
            )}
          </>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border-studio pt-4 text-xs text-text-muted">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/jadwal-servis" className="hover:text-text-primary">
              Jadwal Servis
            </Link>
            <Link href="/panduan" className="hover:text-text-primary">
              Panduan
            </Link>
            <Link href="/privasi" className="hover:text-text-primary">
              Privasi
            </Link>
            <Link href="/sumber" className="hover:text-text-primary">
              Sumber Data
            </Link>
          </div>
          <span>RawatMotor · mrfdl</span>
        </footer>
      </main>

      {/* Modals */}
      {vehicleModalOpen && (
        <VehicleModal
          key={editingVehicle?.id ?? preselectedModelId ?? "new-vehicle"}
          open={vehicleModalOpen}
          initialModelId={preselectedModelId}
          onClose={() => {
            setVehicleModalOpen(false);
            setReplaceSampleOnSave(false);
            setPreselectedModelId(null);
          }}
          onSave={handleSaveVehicle}
          onDelete={
            editingVehicle && store.vehicles.length > 1
              ? handleDeleteVehicle
              : undefined
          }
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

      <MotorGuideModal
        open={intervalGuideOpen}
        onClose={() => setIntervalGuideOpen(false)}
      />

      {photoModalOpen && activeVehicle && (
        <PhotoUploadModal
          key={`photo-${activeVehicle.id}`}
          open={photoModalOpen}
          onClose={() => setPhotoModalOpen(false)}
          existingPhoto={activePhotoUrl}
          onSavePhoto={handleSavePhoto}
          onDeletePhoto={handleDeletePhoto}
        />
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-3 border-t border-border-studio bg-bg-card/95 backdrop-blur-md md:hidden"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
                active ? "text-[#0F766E]" : "text-text-muted hover:text-text-primary"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
              <span className="text-[11px] font-semibold leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
