import type {
  RawatMotorBackupPayload,
  RawatMotorStore,
  Vehicle,
} from "@/types/rawatmotor";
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
export const DEMO_STORAGE_KEY = "rawatmotor-demo";
export const MODE_STORAGE_KEY = "rawatmotor-mode";
export const BACKUP_FASE4_KEY = "rawatmotor_v2_backup_fase4";
export const THEME_KEY = "rawatmotor-theme";
export const SAMPLE_VEHICLE_ID = "sample-matic-125";

export type AppMode = "demo" | "user";

function getStorage(customStorage?: Storage): Storage | null {
  if (customStorage) return customStorage;
  if (typeof window === "undefined") return null;
  return window.localStorage;
}

/**
 * Menyalin isi mentah rawatmotor_v2 sekali ke rawatmotor_v2_backup_fase4
 * sebelum penulisan pertama pada versi baru (tidak pernah menimpa cadangan yang sudah ada).
 */
export function ensureFase4BackupOnce(customStorage?: Storage): void {
  const store = getStorage(customStorage);
  if (!store) return;
  try {
    if (store.getItem(BACKUP_FASE4_KEY) !== null) return;
    const rawUser = store.getItem(STORAGE_KEY);
    if (rawUser !== null) {
      store.setItem(BACKUP_FASE4_KEY, rawUser);
    }
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Membuat data motor contoh dari satu fungsi murni yang menerima `todayISO`.
 * Ritme pemakaian demo: ~33 km/hari, odometer 14.350 km.
 * Urutan tanggal servis naik seiring KM, dan komponen mencakup 4 status
 * (mayoritas Aman, beberapa Segera Ganti, 1-2 Terlewat non-rem, 2 Belum dicatat).
 */
export function createSampleVehicle(todayISO: string = getTodayISO()): Vehicle {
  // Hitung mundur dari todayISO berdasarkan selisih KM / 33 km/hari
  const d435Ago = addDaysISO(todayISO, -435); // 0 km
  const d253Ago = addDaysISO(todayISO, -253); // 6.000 km (~8.350 km lalu / 33)
  const d192Ago = addDaysISO(todayISO, -192); // 8.000 km (~6.350 km lalu / 33)
  const d86Ago = addDaysISO(todayISO, -86); // 11.500 km (~2.850 km lalu / 33)
  const d61Ago = addDaysISO(todayISO, -61); // 12.350 km (~2.000 km lalu / 33, ~2 bln)
  const d28Ago = addDaysISO(todayISO, -28); // 13.425 km
  const d18Ago = addDaysISO(todayISO, -18); // 13.840 km
  const d10Ago = addDaysISO(todayISO, -10); // 14.095 km
  const d3Ago = addDaysISO(todayISO, -3); // 14.335 km

  const components = createPresetComponents("matic-liquid", 14350, todayISO).map(
    (comp) => {
      // Segera Ganti (1% - 25% sisa)
      if (comp.name === "Oli Mesin") {
        return {
          ...comp,
          lastServiceKm: 12350,
          lastServiceDate: d61Ago,
          hasServiceHistory: true,
        };
      }
      if (comp.name === "Servis & Bersih Ruang CVT") {
        return {
          ...comp,
          lastServiceKm: 8000,
          lastServiceDate: d192Ago,
          hasServiceHistory: true,
        };
      }
      if (comp.name === "Busi") {
        return {
          ...comp,
          lastServiceKm: 8000,
          lastServiceDate: d192Ago,
          hasServiceHistory: true,
        };
      }

      // Terlewat (1-2 komponen non-rem agar peringatan rem kritis tidak muncul default)
      if (comp.name === "Filter Udara") {
        return {
          ...comp,
          lastServiceKm: 0,
          lastServiceDate: d435Ago,
          hasServiceHistory: true,
        };
      }
      if (comp.name === "Oli Gardan") {
        return {
          ...comp,
          lastServiceKm: 6000,
          lastServiceDate: d253Ago,
          hasServiceHistory: true,
        };
      }

      // Belum dicatat (2 komponen)
      if (
        comp.name === "Filter Bensin" ||
        comp.name === "Oli Sokbreker Depan"
      ) {
        return {
          ...comp,
          lastServiceKm: 0,
          lastServiceDate: "",
          hasServiceHistory: false,
        };
      }

      // Pengereman & mayoritas komponen lain -> Aman (> 25% sisa)
      if (
        comp.name === "Kampas Rem Depan" ||
        comp.name === "Kampas Rem Belakang" ||
        comp.name === "Ban Depan" ||
        comp.name === "Ban Belakang"
      ) {
        return {
          ...comp,
          lastServiceKm: 11500,
          lastServiceDate: d86Ago,
          hasServiceHistory: true,
        };
      }

      if (comp.name === "Air Radiator / Coolant") {
        return {
          ...comp,
          lastServiceKm: 8000,
          lastServiceDate: d192Ago,
          hasServiceHistory: true,
        };
      }

      return {
        ...comp,
        lastServiceKm: 11500,
        lastServiceDate: d86Ago,
        hasServiceHistory: true,
      };
    }
  );

  return {
    id: SAMPLE_VEHICLE_ID,
    name: "Motor Harian — Matic 125cc",
    plateNumber: "B 4821 RMT",
    vehicleClass: "matic-liquid",
    year: 2023,
    currentOdometer: 14350,
    dailyKmFallback: 33,
    components,
    serviceLogs: [
      {
        id: "srv-sample-1",
        date: d253Ago,
        odometer: 6000,
        workshop: "AHASS Mandala Motor",
        items: [
          { componentId: "oli", componentName: "Oli Mesin", cost: 65000 },
          { componentId: "gardan", componentName: "Oli Gardan", cost: 25000 },
        ],
        totalCost: 90000,
        notes: "Servis rutin 6.000 km, tarikan halus.",
      },
      {
        id: "srv-sample-2",
        date: d192Ago,
        odometer: 8000,
        workshop: "Bengkel Terpadu Jaya",
        items: [
          { componentId: "oli", componentName: "Oli Mesin", cost: 65000 },
          {
            componentId: "cvt",
            componentName: "Servis & Bersih Ruang CVT",
            cost: 60000,
          },
          { componentId: "busi", componentName: "Busi", cost: 25000 },
          {
            componentId: "coolant",
            componentName: "Air Radiator / Coolant",
            cost: 45000,
          },
        ],
        totalCost: 195000,
        notes: "Paket servis berkala 8.000 km. Kampas ganda masih tebal.",
      },
      {
        id: "srv-sample-3",
        date: d86Ago,
        odometer: 11500,
        workshop: "Bengkel Mandiri Jaya",
        items: [
          {
            componentId: "rem-depan",
            componentName: "Kampas Rem Depan",
            cost: 65000,
          },
          {
            componentId: "rem-belakang",
            componentName: "Kampas Rem Belakang",
            cost: 60000,
          },
        ],
        totalCost: 125000,
        notes: "Ganti kampas rem depan & belakang, cek tekanan ban 29/33 psi.",
      },
      {
        id: "srv-sample-4",
        date: d61Ago,
        odometer: 12350,
        workshop: "Bengkel Terpadu Jaya",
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
        odometerKm: 13840,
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
        odometerKm: 14095,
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
        odometerKm: 14335,
        fuelType: "Pertamax",
        pricePerLiter: 12100,
        liters: 4.8,
        totalCost: 58080,
        isFullTank: true,
      },
    ],
    odometerHistory: [
      { id: "odo-1", date: d192Ago, odometer: 8000, note: "Servis berkala" },
      { id: "odo-2", date: d61Ago, odometer: 12350, note: "Ganti oli" },
      { id: "odo-3", date: d28Ago, odometer: 13425, note: "Cek rutin" },
      { id: "odo-4", date: todayISO, odometer: 14350, note: "Posisi terkini" },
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
    createdAt: d253Ago,
  };
}

export function createInitialStore(
  todayISO: string = getTodayISO()
): RawatMotorStore {
  const sample = createSampleVehicle(todayISO);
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

function parseUserStoreFromRaw(raw: string | null): {
  store: RawatMotorStore;
  hasRealUserData: boolean;
} {
  if (!raw) {
    return { store: createEmptyStore(), hasRealUserData: false };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<RawatMotorStore>;
    if (!parsed || !Array.isArray(parsed.vehicles)) {
      return { store: createEmptyStore(), hasRealUserData: false };
    }

    const isLegacySample = parsed.hasSampleData === true;
    const filteredVehicles = (
      isLegacySample
        ? parsed.vehicles.filter((v) => v.id !== SAMPLE_VEHICLE_ID)
        : parsed.vehicles
    ).map(applyLegacyHistoryDerivation);

    const hasRealUserData = filteredVehicles.length > 0;
    const activeId =
      parsed.activeVehicleId &&
      filteredVehicles.some((v) => v.id === parsed.activeVehicleId)
        ? parsed.activeVehicleId
        : filteredVehicles[0]?.id ?? null;

    return {
      store: {
        version: 2,
        activeVehicleId: activeId,
        vehicles: filteredVehicles,
        hasSampleData: false,
        lastBackupAt: parsed.lastBackupAt ?? null,
      },
      hasRealUserData,
    };
  } catch {
    return { store: createEmptyStore(), hasRealUserData: false };
  }
}

export function getActiveMode(customStorage?: Storage): AppMode {
  const store = getStorage(customStorage);
  if (!store) return "demo";
  try {
    const savedMode = store.getItem(MODE_STORAGE_KEY);
    if (savedMode === "demo" || savedMode === "user") {
      return savedMode;
    }
    const { hasRealUserData } = parseUserStoreFromRaw(store.getItem(STORAGE_KEY));
    return hasRealUserData ? "user" : "demo";
  } catch {
    return "demo";
  }
}

export function setActiveMode(mode: AppMode, customStorage?: Storage): void {
  const store = getStorage(customStorage);
  if (!store) return;
  ensureFase4BackupOnce(store);
  try {
    store.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadUserStore(customStorage?: Storage): RawatMotorStore {
  const store = getStorage(customStorage);
  if (!store) return createEmptyStore();
  try {
    const raw = store.getItem(STORAGE_KEY);
    return parseUserStoreFromRaw(raw).store;
  } catch {
    return createEmptyStore();
  }
}

export function saveUserStore(
  data: RawatMotorStore,
  customStorage?: Storage
): void {
  const store = getStorage(customStorage);
  if (!store) return;
  ensureFase4BackupOnce(store);
  try {
    const cleanUserStore: RawatMotorStore = {
      ...data,
      version: 2,
      hasSampleData: false,
    };
    store.setItem(STORAGE_KEY, JSON.stringify(cleanUserStore));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadDemoStore(
  todayISO: string = getTodayISO(),
  customStorage?: Storage
): RawatMotorStore {
  const store = getStorage(customStorage);
  if (!store) return createInitialStore(todayISO);
  try {
    const raw = store.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      return createInitialStore(todayISO);
    }
    const parsed = JSON.parse(raw) as RawatMotorStore;
    if (
      !parsed ||
      parsed.version !== 2 ||
      !Array.isArray(parsed.vehicles) ||
      parsed.vehicles.length === 0
    ) {
      return createInitialStore(todayISO);
    }
    return {
      ...parsed,
      hasSampleData: true,
      vehicles: parsed.vehicles.map(applyLegacyHistoryDerivation),
    };
  } catch {
    return createInitialStore(todayISO);
  }
}

export function saveDemoStore(
  data: RawatMotorStore,
  customStorage?: Storage
): void {
  const store = getStorage(customStorage);
  if (!store) return;
  ensureFase4BackupOnce(store);
  try {
    const demoStore: RawatMotorStore = {
      ...data,
      version: 2,
      hasSampleData: true,
    };
    store.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoStore));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function resetDemoStore(
  todayISO: string = getTodayISO(),
  customStorage?: Storage
): RawatMotorStore {
  const fresh = createInitialStore(todayISO);
  saveDemoStore(fresh, customStorage);
  return fresh;
}

export function saveStoreForTabMode(
  tabMode: AppMode,
  data: RawatMotorStore,
  customStorage?: Storage
): void {
  if (tabMode === "demo") {
    saveDemoStore(data, customStorage);
  } else {
    saveUserStore(data, customStorage);
  }
}

export function loadStore(customStorage?: Storage): RawatMotorStore {
  const mode = getActiveMode(customStorage);
  if (mode === "demo") {
    return loadDemoStore(getTodayISO(), customStorage);
  }
  return loadUserStore(customStorage);
}

export function saveStore(
  data: RawatMotorStore,
  customStorage?: Storage
): void {
  const mode = getActiveMode(customStorage);
  if (mode === "demo") {
    saveDemoStore(data, customStorage);
  } else {
    saveUserStore(data, customStorage);
  }
}

export async function exportFullBackupJson(): Promise<{
  filename: string;
  vehicleCount: number;
  photoCount: number;
}> {
  if (getActiveMode() === "demo") {
    throw new Error("Keluar dari Mode Demo dulu untuk mengekspor data Anda.");
  }

  const today = getTodayISO();
  const current = loadUserStore();
  const updated: RawatMotorStore = {
    ...current,
    lastBackupAt: today,
  };
  saveUserStore(updated);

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
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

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
  if (state.hasSampleData) return false;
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
  let isImportedDemo = false;

  if (
    obj.app === "rawatmotor" &&
    obj.data &&
    typeof obj.data === "object" &&
    Array.isArray((obj.data as Record<string, unknown>).vehicles)
  ) {
    const dataObj = obj.data as RawatMotorStore & { theme?: string };
    isImportedDemo = Boolean(dataObj.hasSampleData);
    restoredTheme = typeof dataObj.theme === "string" ? dataObj.theme : undefined;
    restoredStore = {
      version: 2,
      activeVehicleId:
        dataObj.activeVehicleId ?? dataObj.vehicles[0]?.id ?? null,
      vehicles: dataObj.vehicles.map(applyLegacyHistoryDerivation),
      hasSampleData: false,
      lastBackupAt: dataObj.lastBackupAt ?? getTodayISO(),
    };
    if (obj.photos && typeof obj.photos === "object") {
      photosMap = obj.photos as Record<string, string>;
    }
  } else if (Array.isArray(obj.vehicles)) {
    const legacy = obj as unknown as RawatMotorStore;
    isImportedDemo = Boolean(legacy.hasSampleData);
    restoredStore = {
      version: 2,
      activeVehicleId:
        legacy.activeVehicleId ?? legacy.vehicles[0]?.id ?? null,
      vehicles: legacy.vehicles.map(applyLegacyHistoryDerivation),
      hasSampleData: false,
      lastBackupAt: legacy.lastBackupAt ?? getTodayISO(),
    };
  }

  if (isImportedDemo) {
    throw new Error(
      "Berkas ini berisi data Mode Demo, bukan data motor pengguna."
    );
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
  if (getActiveMode() === "demo") {
    throw new Error("Keluar dari Mode Demo dulu untuk mengimpor data.");
  }

  const text = await file.text();
  const {
    store: restoredStore,
    photos: photosMap,
    theme: restoredTheme,
  } = parseBackupPayloadText(text);

  saveUserStore(restoredStore);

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
