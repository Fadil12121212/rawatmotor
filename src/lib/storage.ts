import type { RawatMotorBackupPayload, RawatMotorStore, Vehicle } from "@/types/rawatmotor";
import { createPresetComponents } from "@/lib/presets";
import {
  addDaysISO,
  applyLegacyHistoryDerivation,
  diffDays,
  getTodayISO,
} from "@/lib/calculations";
import {
  exportAllPhotosAsDataUrls,
  importPhotosFromDataUrls,
} from "@/lib/photoStorage";

export const STORAGE_KEY = "rawatmotor_v2";
export const THEME_KEY = "rawatmotor-theme";

function createSampleVehicle(): Vehicle {
  const today = getTodayISO();
  const d75Ago = addDaysISO(today, -75);
  const d45Ago = addDaysISO(today, -45);
  const d28Ago = addDaysISO(today, -28);
  const d18Ago = addDaysISO(today, -18);
  const d10Ago = addDaysISO(today, -10);
  const d3Ago = addDaysISO(today, -3);

  const components = createPresetComponents("matic-liquid", 14350, today).map(
    (comp) => {
      if (comp.name === "Oli Mesin") {
        return {
          ...comp,
          lastServiceKm: 12150,
          lastServiceDate: d45Ago,
        };
      }
      if (comp.name === "Oli Gardan / Transmisi") {
        return {
          ...comp,
          lastServiceKm: 8000,
          lastServiceDate: d75Ago,
        };
      }
      if (comp.name === "Servis & Bersih Ruang CVT") {
        return {
          ...comp,
          lastServiceKm: 8000,
          lastServiceDate: d75Ago,
        };
      }
      if (comp.name === "Busi Standar") {
        return {
          ...comp,
          lastServiceKm: 8000,
          lastServiceDate: d75Ago,
        };
      }
      if (comp.name === "Filter Udara") {
        return {
          ...comp,
          lastServiceKm: 0,
          lastServiceDate: addDaysISO(today, -320),
        };
      }
      if (comp.name === "Kampas Rem Depan") {
        return {
          ...comp,
          lastServiceKm: 4000,
          lastServiceDate: addDaysISO(today, -210),
        };
      }
      if (comp.name === "Air Radiator / Coolant") {
        return {
          ...comp,
          lastServiceKm: 2000,
          lastServiceDate: addDaysISO(today, -280),
        };
      }
      return {
        ...comp,
        lastServiceKm: 0,
        lastServiceDate: addDaysISO(today, -320),
      };
    }
  );

  return {
    id: "sample-matic-125",
    name: "Motor Harian — Matic 125cc",
    plateNumber: "B 4821 RMT",
    vehicleClass: "matic-liquid",
    year: 2023,
    currentOdometer: 14350,
    dailyKmFallback: 35,
    components,
    serviceLogs: [
      {
        id: "srv-sample-1",
        date: addDaysISO(today, -140),
        odometer: 6000,
        workshop: "AHASS Mandala Motor",
        items: [
          { componentId: "oli", componentName: "Oli Mesin", cost: 65000 },
          { componentId: "cvt", componentName: "Cek & Bersih CVT", cost: 45000 },
        ],
        totalCost: 110000,
        notes: "Tarikan masih halus, tekanan ban disesuaikan 29/33 psi.",
      },
      {
        id: "srv-sample-2",
        date: d75Ago,
        odometer: 8000,
        workshop: "Bengkel Resmi Terpadu",
        items: [
          { componentId: "oli", componentName: "Oli Mesin", cost: 65000 },
          {
            componentId: "gardan",
            componentName: "Oli Gardan / Transmisi",
            cost: 25000,
          },
          {
            componentId: "cvt",
            componentName: "Servis & Bersih Ruang CVT",
            cost: 60000,
          },
          { componentId: "busi", componentName: "Busi Standar", cost: 25000 },
        ],
        totalCost: 175000,
        notes: "Paket servis berkala 8.000 km. Kampas ganda masih tebal.",
      },
      {
        id: "srv-sample-3",
        date: d45Ago,
        odometer: 12150,
        workshop: "Bengkel Mandiri Jaya",
        items: [
          { componentId: "oli", componentName: "Oli Mesin", cost: 65000 },
        ],
        totalCost: 65000,
        notes: "Ganti oli rutin saja, mesin aman tanpa rembes.",
      },
    ],
    fuelLogs: [
      {
        id: "fuel-sample-1",
        date: d18Ago,
        odometer: 13840,
        fuelType: "Pertamax",
        pricePerLiter: 12100,
        liters: 4.1,
        totalCost: 49610,
        isFullTank: true,
      },
      {
        id: "fuel-sample-2",
        date: d10Ago,
        odometer: 14095,
        fuelType: "Pertamax",
        pricePerLiter: 12100,
        liters: 5.2,
        totalCost: 62920,
        isFullTank: true,
      },
      {
        id: "fuel-sample-3",
        date: d3Ago,
        odometer: 14335,
        fuelType: "Pertamax",
        pricePerLiter: 12100,
        liters: 4.8,
        totalCost: 58080,
        isFullTank: true,
      },
    ],
    odometerHistory: [
      { id: "odo-1", date: d75Ago, odometer: 8000, note: "Servis berkala" },
      { id: "odo-2", date: d45Ago, odometer: 12150, note: "Ganti oli" },
      { id: "odo-3", date: d28Ago, odometer: 13100, note: "Cek rutin" },
      { id: "odo-4", date: today, odometer: 14350, note: "Posisi terkini" },
    ],
    tripLogs: [
      {
        id: "trip-sample-1",
        date: d10Ago,
        title: "Komuter Kantor PP",
        distanceKm: 28,
        durationMinutes: 52,
        avgSpeedKmh: 32.3,
        startOdometer: 14095,
        endOdometer: 14123,
      },
      {
        id: "trip-sample-2",
        date: d3Ago,
        title: "Sunmori Lembang",
        distanceKm: 64,
        durationMinutes: 95,
        avgSpeedKmh: 40.4,
        startOdometer: 14271,
        endOdometer: 14335,
      },
    ],
    createdAt: d75Ago,
  };
}

export function createInitialStore(): RawatMotorStore {
  const sample = createSampleVehicle();
  return {
    version: 2,
    activeVehicleId: sample.id,
    vehicles: [sample],
    hasSampleData: true,
    lastBackupAt: null,
  };
}

export function createEmptyStore(): RawatMotorStore {
  return {
    version: 2,
    activeVehicleId: null,
    vehicles: [],
    hasSampleData: false,
    lastBackupAt: null,
  };
}

export function loadStore(): RawatMotorStore {
  if (typeof window === "undefined") {
    return createInitialStore();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as RawatMotorStore;
    if (!parsed || parsed.version !== 2 || !Array.isArray(parsed.vehicles)) {
      const initial = createInitialStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return {
      ...parsed,
      vehicles: parsed.vehicles.map(applyLegacyHistoryDerivation),
    };
  } catch {
    return createInitialStore();
  }
}

export function saveStore(store: RawatMotorStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors gracefully
  }
}

export async function exportFullBackupJson(): Promise<{
  filename: string;
  vehicleCount: number;
  photoCount: number;
}> {
  const today = getTodayISO();
  const current = loadStore();
  const updated: RawatMotorStore = {
    ...current,
    lastBackupAt: today,
  };
  saveStore(updated);

  const vehicleIds = updated.vehicles.map((v) => v.id);
  const photos = await exportAllPhotosAsDataUrls(vehicleIds);
  const photoCount = Object.keys(photos).length;

  let theme: string | undefined;
  try {
    theme = window.localStorage.getItem(THEME_KEY) ?? undefined;
  } catch {
    theme = undefined;
  }

  const payload: RawatMotorBackupPayload = {
    app: "rawatmotor",
    version: 2,
    exportedAt: new Date().toISOString(),
    data: {
      ...updated,
      theme,
    },
    photos,
  };

  const filename = `rawatmotor-backup-${today}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("rawatmotor-storage-updated"));
  }

  return {
    filename,
    vehicleCount: updated.vehicles.length,
    photoCount,
  };
}

export function shouldRemindBackup(
  state: RawatMotorStore,
  todayISO: string = getTodayISO()
): boolean {
  const vehicles = state.vehicles ?? [];
  let totalLogs = 0;
  let hasNewerLog = false;

  for (const v of vehicles) {
    const sLogs = v.serviceLogs ?? [];
    const tLogs = v.tripLogs ?? [];
    const fLogs = v.fuelLogs ?? [];
    totalLogs += sLogs.length + tLogs.length + fLogs.length;

    if (state.lastBackupAt) {
      if (
        sLogs.some((l) => l.date > state.lastBackupAt!) ||
        tLogs.some((l) => l.date > state.lastBackupAt!) ||
        fLogs.some((l) => l.date > state.lastBackupAt!)
      ) {
        hasNewerLog = true;
      }
    }
  }

  if (!state.lastBackupAt) {
    return totalLogs >= 5;
  }

  const daysSince = diffDays(state.lastBackupAt, todayISO);
  return daysSince > 30 && hasNewerLog;
}

export function parseBackupPayloadText(text: string): {
  store: RawatMotorStore;
  photos?: Record<string, string>;
  theme?: string;
} {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("Berkas bukan JSON yang valid.");
  }

  if (!raw || typeof raw !== "object") {
    throw new Error("Struktur berkas cadangan tidak valid.");
  }

  const obj = raw as Record<string, unknown>;
  let restoredStore: RawatMotorStore | null = null;
  let photosMap: Record<string, string> | undefined;
  let restoredTheme: string | undefined;

  // Format v2: RawatMotorBackupPayload
  if (
    obj.app === "rawatmotor" &&
    obj.data &&
    typeof obj.data === "object" &&
    Array.isArray((obj.data as Record<string, unknown>).vehicles)
  ) {
    const dataObj = obj.data as RawatMotorStore & { theme?: string };
    restoredTheme = typeof dataObj.theme === "string" ? dataObj.theme : undefined;
    restoredStore = {
      version: 2,
      activeVehicleId:
        dataObj.activeVehicleId ?? dataObj.vehicles[0]?.id ?? null,
      vehicles: dataObj.vehicles.map(applyLegacyHistoryDerivation),
      hasSampleData: Boolean(dataObj.hasSampleData),
      lastBackupAt: dataObj.lastBackupAt ?? getTodayISO(),
    };
    if (obj.photos && typeof obj.photos === "object") {
      photosMap = obj.photos as Record<string, string>;
    }
  } else if (Array.isArray(obj.vehicles)) {
    // Backward-compatible legacy flat format (v1 or v2 without payload wrapper)
    const legacy = obj as unknown as RawatMotorStore;
    restoredStore = {
      version: 2,
      activeVehicleId:
        legacy.activeVehicleId ?? legacy.vehicles[0]?.id ?? null,
      vehicles: legacy.vehicles.map(applyLegacyHistoryDerivation),
      hasSampleData: Boolean(legacy.hasSampleData),
      lastBackupAt: legacy.lastBackupAt ?? getTodayISO(),
    };
  }

  if (
    !restoredStore ||
    !Array.isArray(restoredStore.vehicles) ||
    restoredStore.vehicles.length === 0
  ) {
    throw new Error("Berkas cadangan tidak berisi data motor RawatMotor.");
  }

  return {
    store: restoredStore,
    photos: photosMap,
    theme: restoredTheme,
  };
}

export async function importFullBackupJson(file: File): Promise<{
  vehicleCount: number;
  photoCount: number;
}> {
  const text = await file.text();
  const {
    store: restoredStore,
    photos: photosMap,
    theme: restoredTheme,
  } = parseBackupPayloadText(text);

  saveStore(restoredStore);

  if (restoredTheme === "dark" || restoredTheme === "light") {
    try {
      window.localStorage.setItem(THEME_KEY, restoredTheme);
      if (restoredTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } catch {
      // Ignore theme storage error
    }
  }

  let photoCount = 0;
  if (photosMap) {
    photoCount = await importPhotosFromDataUrls(photosMap);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("rawatmotor-storage-updated"));
  }

  return {
    vehicleCount: restoredStore.vehicles.length,
    photoCount,
  };
}
