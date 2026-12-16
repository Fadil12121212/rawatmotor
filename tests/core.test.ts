import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateFuelSegments,
  calculateHealthScore,
  evaluateComponent,
} from "@/lib/calculations";
import {
  BIKE_MODELS,
  formatPlainModelTag,
} from "@/lib/bikeModels";
import {
  buildServiceReminderIcsContent,
  buildStnkIcsContent,
} from "@/lib/icsCalendar";
import { getOilRecommendationForVehicle } from "@/lib/oilRecommendations";
import { createSmartPresetComponents } from "@/lib/presets";
import { shouldRemindBackup } from "@/lib/storage";
import type { RawatMotorStore, Vehicle } from "@/types/rawatmotor";

function makeVehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id: "v-test",
    name: "Honda Vario 160",
    plateNumber: "B 1234 RM",
    vehicleClass: "matic-liquid",
    modelId: "honda-vario-160",
    year: 2025,
    currentOdometer: 10000,
    dailyKmFallback: 35,
    components: createSmartPresetComponents(
      "matic-liquid",
      10000,
      8000,
      "2026-10-01",
      { hasLiquidCooling: true }
    ),
    serviceLogs: [],
    fuelLogs: [],
    odometerHistory: [],
    createdAt: "2026-10-01",
    ...overrides,
  };
}

test("evaluateComponent calculates dual-trigger, replacement age, and due dates", () => {
  const comp = {
    id: "oli-1",
    name: "Oli Mesin",
    category: "Mesin & Pelumas" as const,
    intervalKm: 2500,
    intervalMonths: 2,
    lastServiceKm: 8000,
    lastServiceDate: "2026-10-29",
    estimatedCost: 65000,
  };

  const ev = evaluateComponent(comp, 10000, 35, "2026-12-16");
  assert.equal(ev.kmUsed, 2000);
  assert.equal(ev.kmSinceReplaced, 2000);
  assert.equal(ev.kmRemaining, 500);
  assert.equal(ev.daysSinceReplaced, 48);
  assert.equal(ev.daysSinceReplacedLabel, "48 hari lalu");
  assert.equal(ev.status, "Segera Ganti");
  assert.equal(ev.triggerBy, "km");
  assert.equal(ev.dueReason, "Batas KM lebih dekat");
});

test("calculateHealthScore returns 0 for overdue components in weighted average", () => {
  const overdue = evaluateComponent(
    {
      id: "c1",
      name: "Oli Mesin",
      category: "Mesin & Pelumas",
      intervalKm: 2500,
      intervalMonths: 2,
      lastServiceKm: 5000,
      lastServiceDate: "2026-10-01",
      estimatedCost: 65000,
    },
    10000,
    35,
    "2026-12-16"
  );
  assert.equal(overdue.status, "Terlewat");
  assert.equal(calculateHealthScore([overdue]), 0);
});

test("calculateFuelSegments computes accurate Full-to-Full km/L with partial fill in between", () => {
  const res = calculateFuelSegments([
    {
      id: "f1",
      date: "2026-12-01",
      odometer: 10000,
      liters: 4.0,
      totalCost: 50000,
      pricePerLiter: 12500,
      isFullTank: true,
      fuelType: "Pertamax",
    },
    {
      id: "f2",
      date: "2026-12-05",
      odometer: 10150,
      liters: 2.0,
      totalCost: 25000,
      pricePerLiter: 12500,
      isFullTank: false,
      fuelType: "Pertamax",
    },
    {
      id: "f3",
      date: "2026-12-10",
      odometer: 10350,
      liters: 5.0,
      totalCost: 62500,
      pricePerLiter: 12500,
      isFullTank: true,
      fuelType: "Pertamax",
    },
  ]);

  assert.equal(res.segments.length, 1);
  // 350 km / (2.0 + 5.0 L) = 50.0 km/L
  assert.equal(res.averageKmPerLiter, 50);
  assert.equal(res.averageCostPerKm, 250);
});

test("BIKE_MODELS has 80+ models and formatPlainModelTag uses everyday Indonesian labels", () => {
  assert.ok(BIKE_MODELS.length >= 80, `Expected >=80 models, got ${BIKE_MODELS.length}`);

  const beat = BIKE_MODELS.find((m) => m.id === "honda-beat");
  assert.ok(beat);
  assert.equal(formatPlainModelTag(beat), "110cc · Tanpa Radiator");

  const vario160 = BIKE_MODELS.find((m) => m.id === "honda-vario-160");
  assert.ok(vario160);
  assert.equal(formatPlainModelTag(vario160), "160cc · Pakai Radiator");

  const alva = BIKE_MODELS.find((m) => m.id === "alva-cervo");
  assert.ok(alva);
  assert.equal(formatPlainModelTag(alva), "Listrik · Tanpa Oli & Busi");
});

test("getOilRecommendationForVehicle separates JASO MB matic vs JASO MA2 sport vs 2-Tak vs EV", () => {
  const vario = makeVehicle();
  const varioOil = getOilRecommendationForVehicle(vario);
  assert.match(varioOil.jaso, /JASO MB/);
  assert.ok(varioOil.tiers.oem.products[0].includes("AHM Oil"));
  assert.ok(!varioOil.tiers.fullSynthEster.products.join(",").includes("5100"));

  const r15 = makeVehicle({
    name: "Yamaha R15M",
    vehicleClass: "sport-naked",
    modelId: "yamaha-r15",
  });
  const r15Oil = getOilRecommendationForVehicle(r15);
  assert.match(r15Oil.jaso, /JASO MA2/);
  assert.ok(r15Oil.tiers.oem.products[0].includes("Yamalube Sport"));

  const ninja2t = makeVehicle({
    name: "Kawasaki Ninja 150 RR",
    vehicleClass: "2-tak",
    modelId: "kawasaki-ninja-150-rr",
  });
  assert.match(getOilRecommendationForVehicle(ninja2t).jaso, /JASO FC \/ FD/);

  const ev = makeVehicle({
    name: "Alva Cervo",
    vehicleClass: "motor-listrik",
    modelId: "alva-cervo",
  });
  assert.match(getOilRecommendationForVehicle(ev).jaso, /API GL-4/);
});

test("icsCalendar emits valid RFC 5545 CRLF VCALENDAR with VALARM for STNK, SIM C, and service schedules", () => {
  const vehicle = makeVehicle({
    stnkAnnualExpiry: "2027-03-10",
    stnkFiveYearExpiry: "2030-03-10",
    simExpiry: "2027-06-15",
  });

  const stnkIcs = buildStnkIcsContent(vehicle);
  assert.ok(stnkIcs.includes("\r\n"));
  assert.ok(stnkIcs.includes("BEGIN:VCALENDAR"));
  assert.ok(stnkIcs.includes("Pajak Tahunan STNK"));
  assert.ok(stnkIcs.includes("Pajak 5 Tahunan"));
  assert.ok(stnkIcs.includes("Perpanjangan SIM C"));
  assert.ok(stnkIcs.includes("TRIGGER:-P14D"));
  assert.ok(stnkIcs.includes("TRIGGER:-P3D"));

  const evals = vehicle.components.map((c) =>
    evaluateComponent(c, vehicle.currentOdometer, vehicle.dailyKmFallback, "2026-12-16")
  );
  const srvIcs = buildServiceReminderIcsContent(vehicle, evals);
  assert.ok(srvIcs.includes("BEGIN:VEVENT"));
  assert.ok(srvIcs.includes("TRIGGER:-P7D"));
  assert.ok(srvIcs.includes("TRIGGER:-P1D"));
});

test("calculateFuelSegments supports odometerKm difference and distanceKm fallback", () => {
  const byOdo = calculateFuelSegments([
    {
      id: "a1",
      date: "2026-12-01",
      odometer: 14000,
      odometerKm: 14000,
      liters: 4,
      totalCost: 48400,
      pricePerLiter: 12100,
      isFullTank: true,
      fuelType: "Pertamax",
    },
    {
      id: "a2",
      date: "2026-12-08",
      odometer: 14250,
      odometerKm: 14250,
      liters: 5,
      totalCost: 60500,
      pricePerLiter: 12100,
      isFullTank: true,
      fuelType: "Pertamax",
    },
  ]);
  assert.equal(byOdo.averageKmPerLiter, 50);

  const byDist = calculateFuelSegments([
    {
      id: "b1",
      date: "2026-12-01",
      odometer: 14000,
      liters: 4,
      totalCost: 48400,
      pricePerLiter: 12100,
      isFullTank: true,
      fuelType: "Pertamax",
    },
    {
      id: "b2",
      date: "2026-12-08",
      odometer: 14000,
      distanceKm: 200,
      liters: 4,
      totalCost: 48400,
      pricePerLiter: 12100,
      isFullTank: true,
      fuelType: "Pertamax",
    },
  ]);
  assert.equal(byDist.averageKmPerLiter, 50);
});

test("custom component interval updates evaluation and preserves defaultIntervalKm/Months for reset", () => {
  const vehicle = makeVehicle();
  const oli = vehicle.components.find((c) => c.name === "Oli Mesin")!;
  assert.equal(oli.defaultIntervalKm, 2500);
  assert.equal(oli.defaultIntervalMonths, 2);

  const customComp = {
    ...oli,
    intervalKm: 4000,
    intervalMonths: 4,
  };
  const customEval = evaluateComponent(customComp, 10000, 35, "2026-11-15");
  assert.equal(customEval.kmRemaining, 2000);
  assert.equal(customEval.status, "Aman");

  const resetComp = {
    ...customComp,
    intervalKm: customComp.defaultIntervalKm ?? customComp.intervalKm,
    intervalMonths: customComp.defaultIntervalMonths ?? customComp.intervalMonths,
  };
  const resetEval = evaluateComponent(resetComp, 10000, 35, "2026-11-15");
  assert.equal(resetEval.kmRemaining, 500);
  assert.equal(resetEval.status, "Segera Ganti");
});

test("shouldRemindBackup triggers at >= 5 logs without backup or > 30 days with newer logs", () => {
  const baseStore = (
    lastBackupAt: string | null,
    fuelCount: number,
    fuelDate = "2026-12-15"
  ): RawatMotorStore => ({
    version: 2,
    activeVehicleId: "v-test",
    hasSampleData: false,
    lastBackupAt,
    vehicles: [
      makeVehicle({
        fuelLogs: Array.from({ length: fuelCount }, (_, i) => ({
          id: `f-${i}`,
          date: fuelDate,
          odometer: 10000 + i * 100,
          liters: 3,
          totalCost: 36300,
          pricePerLiter: 12100,
          isFullTank: true,
          fuelType: "Pertamax",
        })),
      }),
    ],
  });

  assert.equal(shouldRemindBackup(baseStore(null, 4), "2026-12-16"), false);
  assert.equal(shouldRemindBackup(baseStore(null, 5), "2026-12-16"), true);
  assert.equal(
    shouldRemindBackup(baseStore("2026-12-01", 5, "2026-12-15"), "2026-12-16"),
    false
  );
  assert.equal(
    shouldRemindBackup(baseStore("2026-11-01", 5, "2026-10-30"), "2026-12-16"),
    false
  );
  assert.equal(
    shouldRemindBackup(baseStore("2026-11-01", 5, "2026-12-10"), "2026-12-16"),
    true
  );
});
