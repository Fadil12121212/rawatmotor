import { RawatMotorStore, Vehicle } from "@/types/rawatmotor";
import { createPresetComponents } from "@/lib/presets";
import { addDaysISO, getTodayISO } from "@/lib/calculations";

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
    return parsed;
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
