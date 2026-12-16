import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

import {
  calculateAdaptiveDailyKm,
  calculateFuelSegments,
  calculateHealthScore,
  calculateHealthSummary,
  calculateUpcomingCost60Days,
  calculateVehicleTco,
  evaluateComponent,
  getCriticalBrakeAlerts,
  resolveComponentHasHistory,
} from "@/lib/calculations";
import {
  haversineKm,
  parseGpxText,
  simplifyRoutePoints,
} from "@/lib/gpxParser";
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
import {
  CERTIFICATE_DISCLAIMER,
  CERTIFICATE_FOOTER_LEFT,
  CERTIFICATE_FOOTER_RIGHT,
  DEMO_WATERMARK_LABEL,
  formatWorkshopServiceTag,
} from "@/lib/certificateText";
import { wrapTextLines } from "@/lib/textWrap";
import { buildReportIssueUrl } from "@/lib/siteInfo";
import {
  getBikeModelBySlug,
  getRelatedBikeModels,
  getScheduleForModel,
  getValidBikeModels,
} from "@/lib/serviceScheduleData";
import {
  BACKUP_FASE4_KEY,
  DEMO_STORAGE_KEY,
  MODE_STORAGE_KEY,
  SAMPLE_VEHICLE_ID,
  STORAGE_KEY,
  createSampleVehicle,
  getActiveMode,
  loadDemoStore,
  loadUserStore,
  parseBackupPayloadText,
  resetDemoStore,
  saveDemoStore,
  saveStoreForTabMode,
  setActiveMode,
  shouldRemindBackup,
} from "@/lib/storage";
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

test("calculateAdaptiveDailyKm computes adaptive rhythm from FuelLog when >= 3 days and clamps 5..250", () => {
  const shortSpan = calculateAdaptiveDailyKm(
    [
      {
        id: "f1",
        date: "2026-12-10",
        odometer: 10000,
        odometerKm: 10000,
        liters: 3,
        totalCost: 36300,
        pricePerLiter: 12100,
        isFullTank: true,
        fuelType: "Pertamax",
      },
      {
        id: "f2",
        date: "2026-12-11",
        odometer: 10080,
        odometerKm: 10080,
        liters: 2,
        totalCost: 24200,
        pricePerLiter: 12100,
        isFullTank: true,
        fuelType: "Pertamax",
      },
    ],
    35
  );
  assert.equal(shortSpan.isFromFuelLogs, false);
  assert.equal(shortSpan.dailyKm, 35);

  const validSpan = calculateAdaptiveDailyKm(
    [
      {
        id: "f1",
        date: "2026-12-01",
        odometer: 10000,
        odometerKm: 10000,
        liters: 4,
        totalCost: 48400,
        pricePerLiter: 12100,
        isFullTank: true,
        fuelType: "Pertamax",
      },
      {
        id: "f2",
        date: "2026-12-11",
        odometer: 10400,
        odometerKm: 10400,
        liters: 4,
        totalCost: 48400,
        pricePerLiter: 12100,
        isFullTank: true,
        fuelType: "Pertamax",
      },
    ],
    35
  );
  assert.equal(validSpan.isFromFuelLogs, true);
  assert.equal(validSpan.dailyKm, 40);

  const clampedHigh = calculateAdaptiveDailyKm(
    [
      {
        id: "f1",
        date: "2026-12-01",
        odometer: 10000,
        odometerKm: 10000,
        liters: 4,
        totalCost: 48400,
        pricePerLiter: 12100,
        isFullTank: true,
        fuelType: "Pertamax",
      },
      {
        id: "f2",
        date: "2026-12-05",
        odometer: 12000,
        odometerKm: 12000,
        liters: 4,
        totalCost: 48400,
        pricePerLiter: 12100,
        isFullTank: true,
        fuelType: "Pertamax",
      },
    ],
    35
  );
  assert.equal(clampedHigh.dailyKm, 250);
});

test("calculateVehicleTco sums service, fuel, and annual tax into TCO and Rp/km", () => {
  const bike = makeVehicle({
    annualTaxEstimate: 350000,
    currentOdometer: 10500,
    createdAt: "2026-10-16",
    serviceLogs: [
      {
        id: "s1",
        date: "2026-11-01",
        odometer: 10000,
        workshop: "AHASS",
        items: [{ componentId: "c1", componentName: "Oli Mesin", cost: 65000 }],
        totalCost: 65000,
        notes: "",
      },
    ],
    fuelLogs: [
      {
        id: "f1",
        date: "2026-11-15",
        odometer: 10200,
        odometerKm: 10200,
        liters: 4,
        totalCost: 50000,
        pricePerLiter: 12500,
        isFullTank: true,
        fuelType: "Pertamax",
      },
    ],
  });

  const tco = calculateVehicleTco(bike, "2026-12-16");
  assert.equal(tco.totalService, 65000);
  assert.equal(tco.totalFuel, 50000);
  assert.equal(tco.annualTax, 350000);
  assert.equal(tco.totalTco, 465000);
  assert.equal(tco.spanKm, 500);
  assert.equal(tco.realCostPerKm, Math.round(115000 / 500));
});

test("gpxParser parses GPX trackpoints, computes Haversine km, and simplifies >120 points", () => {
  const sampleGpx = `<?xml version="1.0" encoding="UTF-8"?>
  <gpx version="1.1">
    <trk><name>Sunmori Lembang</name><trkseg>
      <trkpt lat="-6.9175" lon="107.6191"></trkpt>
      <trkpt lat="-6.8167" lon="107.6167"></trkpt>
    </trkseg></trk>
  </gpx>`;

  const parsed = parseGpxText(sampleGpx);
  assert.equal(parsed.routeName, "Sunmori Lembang");
  assert.equal(parsed.routePoints.length, 2);
  const direct = haversineKm(-6.9175, 107.6191, -6.8167, 107.6167);
  assert.ok(direct > 10 && direct < 13);
  assert.equal(parsed.distanceKm, Math.round(direct * 10) / 10);

  const many = Array.from({ length: 250 }, (_, i) => ({
    lat: -6.9 + i * 0.001,
    lon: 107.6 + i * 0.001,
  }));
  const simplified = simplifyRoutePoints(many, 120);
  assert.equal(simplified.length, 120);
  assert.deepEqual(simplified[0], many[0]);
  assert.deepEqual(simplified[119], many[249]);
});

test("unrecorded component evaluates as 'Belum dicatat' and 12.000 km bike without history has zero overdue items", () => {
  const comps = createSmartPresetComponents(
    "matic-liquid",
    12000,
    null,
    "2026-12-16"
  );
  const evals = comps.map((c) =>
    evaluateComponent(c, 12000, 35, "2026-12-16")
  );
  assert.ok(evals.length > 0);
  assert.ok(evals.every((e) => e.status === "Belum dicatat"));
  assert.equal(
    evals.filter((e) => e.status === "Terlewat").length,
    0
  );
});

test("health summary returns 'Belum cukup data' (score=null) when < 3 recorded and scores only recorded items when >= 3", () => {
  const comps = createSmartPresetComponents(
    "matic-air",
    12000,
    null,
    "2026-12-16",
    undefined,
    {
      "Oli Mesin": { mode: "now" },
      "Oli Gardan": { mode: "km", lastKm: 11500, lastDate: "" },
    }
  );
  const evalsTwo = comps.map((c) =>
    evaluateComponent(c, 12000, 35, "2026-12-16")
  );
  const summaryTwo = calculateHealthSummary(evalsTwo);
  assert.equal(summaryTwo.isEnoughData, false);
  assert.equal(summaryTwo.score, null);
  assert.equal(summaryTwo.recordedCount, 2);

  // Add a 3rd recorded component
  const withThree = comps.map((c) =>
    c.name === "Busi"
      ? {
          ...c,
          hasServiceHistory: true,
          lastServiceKm: 12000,
          lastServiceDate: "2026-12-16",
        }
      : c
  );
  const evalsThree = withThree.map((c) =>
    evaluateComponent(c, 12000, 35, "2026-12-16")
  );
  const summaryThree = calculateHealthSummary(evalsThree);
  assert.equal(summaryThree.isEnoughData, true);
  assert.equal(summaryThree.recordedCount, 3);
  assert.ok(summaryThree.score !== null && summaryThree.score > 90);

  // Check KM-only component marks date unset
  const gardanEval = evalsThree.find(
    (e) => e.component.name === "Oli Gardan"
  )!;
  assert.equal(gardanEval.isDateUnset, true);
  assert.equal(gardanEval.lastReplacedFormatted, "Waktu belum diatur");
});

test("legacy migration threshold: 600 km bike stays recorded, 12.000 km auto-0km becomes unrecorded without mutating lastServiceKm", () => {
  const legacyComp = {
    id: "oli-1",
    name: "Oli Mesin",
    category: "Mesin & Pelumas" as const,
    intervalKm: 2500,
    intervalMonths: 2,
    lastServiceKm: 0,
    lastServiceDate: "2026-10-01",
    estimatedCost: 65000,
  };

  // 600 km bike without serviceLogs stays recorded (threshold is > 3.000 km)
  assert.equal(
    resolveComponentHasHistory(legacyComp, {
      currentOdometer: 600,
      serviceLogs: [],
    }),
    true
  );

  // 12.000 km bike without serviceLogs and lastServiceKm=0 -> unrecorded
  assert.equal(
    resolveComponentHasHistory(legacyComp, {
      currentOdometer: 12000,
      serviceLogs: [],
    }),
    false
  );

  // 12.000 km bike WITH serviceLog at 0 km -> stays recorded
  assert.equal(
    resolveComponentHasHistory(legacyComp, {
      currentOdometer: 12000,
      serviceLogs: [
        {
          id: "log-0",
          date: "2026-10-01",
          odometer: 0,
          workshop: "Bengkel Resmi",
          items: [{ componentId: "oli-1", componentName: "Oli Mesin", cost: 65000 }],
          totalCost: 65000,
          notes: "",
        },
      ],
    }),
    true
  );
});

test("parseBackupPayloadText imports legacy JSON safely and preserves lastServiceKm", () => {
  const legacyJson = JSON.stringify({
    version: 2,
    activeVehicleId: "v-old",
    hasSampleData: false,
    lastBackupAt: null,
    vehicles: [
      makeVehicle({
        id: "v-old",
        currentOdometer: 12000,
        serviceLogs: [],
        components: [
          {
            id: "c1",
            name: "Oli Mesin",
            category: "Mesin & Pelumas",
            intervalKm: 2500,
            intervalMonths: 2,
            lastServiceKm: 0,
            lastServiceDate: "2026-10-01",
            estimatedCost: 65000,
          },
          {
            id: "c2",
            name: "Busi Standar",
            category: "Kelistrikan",
            intervalKm: 8000,
            intervalMonths: 8,
            lastServiceKm: 8000,
            lastServiceDate: "2026-11-01",
            estimatedCost: 25000,
          },
        ],
      }),
    ],
  });

  const parsed = parseBackupPayloadText(legacyJson);
  const v = parsed.store.vehicles[0];
  assert.equal(v.components[0].lastServiceKm, 0);
  assert.equal(v.components[0].hasServiceHistory, false);
  assert.equal(v.components[1].lastServiceKm, 8000);
  assert.equal(v.components[1].hasServiceHistory, true);
});

test("certificate display texts do not contain 'verified' or 'terverifikasi' claims", () => {
  const texts = [
    CERTIFICATE_FOOTER_LEFT,
    CERTIFICATE_FOOTER_RIGHT,
    CERTIFICATE_DISCLAIMER,
    formatWorkshopServiceTag("RM-4350"),
  ];
  for (const t of texts) {
    assert.equal(/verified|terverifikasi/i.test(t), false, `Found forbidden word in: ${t}`);
  }
  assert.ok(formatWorkshopServiceTag("RM-4350").includes("Dicatat via Mode Bengkel"));
  assert.ok(CERTIFICATE_FOOTER_RIGHT.includes("CATATAN MANDIRI"));
  assert.ok(CERTIFICATE_DISCLAIMER.includes("tidak diverifikasi pihak ketiga"));
});

test("wrapTextLines wraps words, breaks long single words by char, handles special chars, and adds ellipsis only on overflow", () => {
  const measure10 = (s: string) => s.length * 10;

  // Empty & whitespace
  assert.deepEqual(wrapTextLines("", 100, measure10, 2), []);
  assert.deepEqual(wrapTextLines("   ", 100, measure10, 2), []);

  // Exact boundary width (10 chars * 10 = 100px) -> 1 line, NO ellipsis
  assert.deepEqual(wrapTextLines("B 1234 ABC", 100, measure10, 2), [
    "B 1234 ABC",
  ]);

  // Single very long word > maxWidth -> split by character
  const longWord = wrapTextLines("Throttle&Injektor12345", 100, measure10, 2);
  assert.equal(longWord.length, 2);
  assert.equal(longWord[0], "Throttle&I");
  assert.ok(longWord[1].endsWith("…"));
  assert.ok(measure10(longWord[1]) <= 100);

  // maxLines = 1
  const oneLine = wrapTextLines(
    "Motor Harian — Matic 125cc · B 1234 ABC",
    150,
    measure10,
    1
  );
  assert.equal(oneLine.length, 1);
  assert.ok(oneLine[0].endsWith("…"));
  assert.ok(measure10(oneLine[0]) <= 150);

  // Symbols "—", "·", "&", numbers without overflow -> no ellipsis
  const exactFit2Lines = wrapTextLines(
    "Throttle & Injektor — 125cc · 2026",
    200,
    measure10,
    2
  );
  assert.equal(exactFit2Lines.length, 2);
  assert.equal(exactFit2Lines.join("").includes("…"), false);
});

function createFakeStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

test("demo vehicle dates scale with todayISO & KM, and cover all 4 statuses without critical brake alert", () => {
  for (const today of ["2026-06-15", "2026-12-16"]) {
    const sample = createSampleVehicle(today);
    const logsAsc = [...sample.serviceLogs].sort(
      (a, b) => a.odometer - b.odometer
    );
    for (let i = 1; i < logsAsc.length; i++) {
      assert.ok(
        logsAsc[i].date > logsAsc[i - 1].date,
        `Expected ascending date for ${logsAsc[i].odometer} km on ${today}`
      );
      assert.ok(logsAsc[i].date <= today);
    }

    const evals = sample.components.map((c) =>
      evaluateComponent(c, sample.currentOdometer, sample.dailyKmFallback, today, sample)
    );
    const statuses = new Set(evals.map((e) => e.status));
    assert.ok(statuses.has("Aman"));
    assert.ok(statuses.has("Segera Ganti"));
    assert.ok(statuses.has("Terlewat"));
    assert.ok(statuses.has("Belum dicatat"));
    assert.equal(getCriticalBrakeAlerts(evals).length, 0);
  }
});

test("demo mode isolation, legacy store shapes, mixed data, and byte-level preservation of rawatmotor_v2", () => {
  // 1. Legacy hasSampleData: true -> initial mode is demo, user store is empty
  const onlySampleRaw = JSON.stringify({
    version: 2,
    activeVehicleId: SAMPLE_VEHICLE_ID,
    hasSampleData: true,
    lastBackupAt: null,
    vehicles: [createSampleVehicle("2026-12-01")],
  });
  const s1 = createFakeStorage({ [STORAGE_KEY]: onlySampleRaw });
  assert.equal(getActiveMode(s1), "demo");
  assert.equal(loadUserStore(s1).vehicles.length, 0);

  // 2. Legacy hasSampleData: false -> initial mode is user, data preserved
  const realBike = makeVehicle({ id: "user-bike-1", name: "Vario Asli" });
  const realUserRaw = JSON.stringify({
    version: 2,
    activeVehicleId: realBike.id,
    hasSampleData: false,
    lastBackupAt: null,
    vehicles: [realBike],
  });
  const s2 = createFakeStorage({ [STORAGE_KEY]: realUserRaw });
  assert.equal(getActiveMode(s2), "user");
  assert.equal(loadUserStore(s2).vehicles.length, 1);
  assert.equal(loadUserStore(s2).vehicles[0].id, "user-bike-1");

  // 3. Legacy missing hasSampleData -> initial mode is user
  const noFlagRaw = JSON.stringify({
    version: 2,
    activeVehicleId: realBike.id,
    vehicles: [realBike],
  });
  const s3 = createFakeStorage({ [STORAGE_KEY]: noFlagRaw });
  assert.equal(getActiveMode(s3), "user");
  assert.equal(loadUserStore(s3).vehicles.length, 1);

  // 4. Mixed data (hasSampleData: true + user bike) -> user bike is kept, sample filtered out
  const mixedRaw = JSON.stringify({
    version: 2,
    activeVehicleId: SAMPLE_VEHICLE_ID,
    hasSampleData: true,
    vehicles: [createSampleVehicle("2026-12-01"), realBike],
  });
  const s4 = createFakeStorage({ [STORAGE_KEY]: mixedRaw });
  assert.equal(getActiveMode(s4), "user");
  const mixedUserStore = loadUserStore(s4);
  assert.equal(mixedUserStore.vehicles.length, 1);
  assert.equal(mixedUserStore.vehicles[0].id, "user-bike-1");

  // 5. Switching modes, modifying demo, and resetting demo NEVER alter rawatmotor_v2 bytes
  setActiveMode("demo", s2);
  const demoStore = loadDemoStore("2026-12-16", s2);
  demoStore.vehicles[0].currentOdometer += 250;
  saveDemoStore(demoStore, s2);
  resetDemoStore("2026-12-16", s2);
  setActiveMode("user", s2);

  assert.equal(s2.getItem(STORAGE_KEY), realUserRaw);
  assert.equal(s2.getItem(BACKUP_FASE4_KEY), realUserRaw);
  assert.ok(s2.getItem(DEMO_STORAGE_KEY) !== null);
  assert.equal(s2.getItem(MODE_STORAGE_KEY), "user");
});

test("DEMO_WATERMARK_LABEL is honest and parseBackupPayloadText rejects demo JSON", () => {
  assert.equal(DEMO_WATERMARK_LABEL, "CONTOH · DATA DEMO");
  assert.equal(/verified|terverifikasi/i.test(DEMO_WATERMARK_LABEL), false);

  const demoJson = JSON.stringify({
    app: "rawatmotor",
    version: 2,
    exportedAt: "2026-12-16T00:00:00Z",
    data: {
      version: 2,
      activeVehicleId: SAMPLE_VEHICLE_ID,
      hasSampleData: true,
      lastBackupAt: null,
      vehicles: [createSampleVehicle("2026-12-16")],
    },
  });
  assert.throws(() => parseBackupPayloadText(demoJson), /Mode Demo/i);
});

test("two tabs with different modes do not overwrite each other and mixed data writes to rawatmotor_v2", () => {
  const realBike = makeVehicle({ id: "user-bike-tab", name: "Vario Tab" });
  const userRaw = JSON.stringify({
    version: 2,
    activeVehicleId: realBike.id,
    hasSampleData: false,
    lastBackupAt: null,
    vehicles: [realBike],
  });
  const s = createFakeStorage({
    [STORAGE_KEY]: userRaw,
    [MODE_STORAGE_KEY]: "user",
  });

  // Tab A is in demo mode, Tab B is in user mode
  const demoStore = loadDemoStore("2026-12-16", s);
  demoStore.vehicles[0].currentOdometer = 99999;
  saveStoreForTabMode("demo", demoStore, s);

  // User store & rawatmotor-mode remain untouched!
  assert.equal(s.getItem(MODE_STORAGE_KEY), "user");
  assert.equal(JSON.parse(s.getItem(STORAGE_KEY)!).vehicles[0].id, "user-bike-tab");
  assert.equal(
    JSON.parse(s.getItem(DEMO_STORAGE_KEY)!).vehicles[0].currentOdometer,
    99999
  );

  // Mixed data saved in user mode stays in rawatmotor_v2 with hasSampleData: false
  saveStoreForTabMode(
    "user",
    {
      version: 2,
      activeVehicleId: realBike.id,
      hasSampleData: true,
      lastBackupAt: null,
      vehicles: [realBike],
    },
    s
  );
  const savedUser = JSON.parse(s.getItem(STORAGE_KEY)!);
  assert.equal(savedUser.hasSampleData, false);
  assert.equal(savedUser.vehicles[0].id, "user-bike-tab");
});

test("public/sw-rules.js handles strategies, ignored requests, and obsolete cache cleanup", () => {
  const require = createRequire(import.meta.url);
  const swRules = require("../public/sw-rules.js");

  const origin = "https://rawatmotor-dusky.vercel.app";

  assert.equal(
    swRules.getCacheStrategy({
      method: "GET",
      url: `${origin}/`,
      origin,
      mode: "navigate",
      headers: { accept: "text/html" },
    }),
    "network-first-html"
  );
  assert.equal(
    swRules.getCacheStrategy({
      method: "GET",
      url: `${origin}/_next/static/chunks/app.js`,
      origin,
      headers: {},
    }),
    "cache-first-static"
  );
  assert.equal(
    swRules.getCacheStrategy({
      method: "GET",
      url: `${origin}/_next/static/media/font.woff2`,
      origin,
      headers: {},
    }),
    "cache-first-static"
  );
  assert.equal(
    swRules.getCacheStrategy({
      method: "GET",
      url: `${origin}/icon-maskable`,
      origin,
      headers: {},
    }),
    "stale-while-revalidate-image"
  );

  // Ignored requests
  assert.equal(
    swRules.getCacheStrategy({
      method: "POST",
      url: `${origin}/`,
      origin,
      headers: {},
    }),
    "ignore"
  );
  assert.equal(
    swRules.getCacheStrategy({
      method: "GET",
      url: "https://example.com/a.js",
      origin,
      headers: {},
    }),
    "ignore"
  );
  assert.equal(
    swRules.getCacheStrategy({
      method: "GET",
      url: `${origin}/api/health`,
      origin,
      headers: {},
    }),
    "ignore"
  );
  assert.equal(
    swRules.getCacheStrategy({
      method: "GET",
      url: `${origin}/dev/share-preview`,
      origin,
      headers: {},
    }),
    "ignore"
  );
  assert.equal(
    swRules.getCacheStrategy({
      method: "GET",
      url: `${origin}/?_rsc=abc123`,
      origin,
      headers: {},
    }),
    "ignore"
  );
  for (const hdr of ["RSC", "Next-Router-Prefetch", "Next-Url", "Range"]) {
    assert.equal(
      swRules.getCacheStrategy({
        method: "GET",
        url: `${origin}/`,
        origin,
        headers: { [hdr]: "1" },
      }),
      "ignore"
    );
  }

  // Only deletes rawatmotor-* keys not in active list
  const active = [
    swRules.STATIC_CACHE_NAME,
    swRules.HTML_CACHE_NAME,
    swRules.IMAGE_CACHE_NAME,
  ];
  const toDelete = swRules.getObsoleteCacheKeys(
    ["rawatmotor-v1", "rawatmotor-v2", ...active, "other-site-cache"],
    active
  );
  assert.deepEqual(toDelete, ["rawatmotor-v1", "rawatmotor-v2"]);
  assert.equal(swRules.CACHE_VERSION, "rawatmotor-v6");
  assert.ok(swRules.APP_SHELL_ASSETS.includes("/jadwal-servis"));
  assert.ok(swRules.APP_SHELL_ASSETS.includes("/panduan"));
  assert.ok(swRules.APP_SHELL_ASSETS.includes("/privasi"));
  assert.ok(swRules.APP_SHELL_ASSETS.includes("/sumber"));
  assert.equal(
    swRules.APP_SHELL_ASSETS.some((u: string) => u.startsWith("/images/")),
    false
  );
});

test("buildReportIssueUrl hides button on placeholders, formats WhatsApp or mailto, and omits private fields", () => {
  assert.equal(buildReportIssueUrl("Honda Vario 160", "Oli Mesin"), null);

  const waUrl = buildReportIssueUrl(
    "Honda Vario 160",
    "Oli Mesin",
    "6281234567890",
    ""
  );
  assert.ok(waUrl && waUrl.startsWith("https://wa.me/6281234567890?text="));
  assert.ok(decodeURIComponent(waUrl).includes("Honda Vario 160"));
  assert.ok(decodeURIComponent(waUrl).includes("Oli Mesin"));

  const mailUrl = buildReportIssueUrl(
    "Yamaha NMAX 155",
    "V-Belt",
    "[ISI PEMILIK]",
    "halo@contoh.id"
  );
  assert.ok(mailUrl && mailUrl.startsWith("mailto:halo@contoh.id?"));
  assert.ok(decodeURIComponent(mailUrl).includes("Yamaha NMAX 155"));
  assert.ok(decodeURIComponent(mailUrl).includes("V-Belt"));
});

test("serviceScheduleData validates 80+ models, metadata limits (<=60 / <=155), and 5 related models", () => {
  const { valid, skipped } = getValidBikeModels();
  assert.ok(valid.length >= 80);
  assert.equal(skipped.length, 0);

  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const model of valid) {
    const bundle = getScheduleForModel(model);
    assert.ok(bundle.components.length > 0);
    assert.ok(
      bundle.metadataTitle.length <= 60,
      `Title too long for ${model.id}: ${bundle.metadataTitle}`
    );
    assert.ok(
      bundle.metadataDescription.length <= 155,
      `Description too long for ${model.id}: ${bundle.metadataDescription}`
    );
    assert.equal(bundle.faqs.length, 3);
    titles.add(bundle.metadataTitle);
    descriptions.add(bundle.metadataDescription);
  }

  assert.equal(titles.size, valid.length);
  assert.equal(descriptions.size, valid.length);

  const vario160 = getBikeModelBySlug("honda-vario-160");
  assert.ok(vario160 !== null);
  const related = getRelatedBikeModels(vario160!, 5);
  assert.equal(related.length, 5);
  assert.equal(related.some((r) => r.id === "honda-vario-160"), false);
});

test("custom components support partial intervals without NaN, 'Belum dicatat', .ics, health score, and JSON round-trip", () => {
  // 1. Month-only custom component (intervalKm = 0, intervalMonths = 6)
  const monthOnly = {
    id: "custom-lampu",
    name: "Lampu LED Kustom",
    category: "Kelistrikan" as const,
    intervalKm: 0,
    intervalMonths: 6,
    lastServiceKm: 10000,
    lastServiceDate: "2026-07-01",
    hasServiceHistory: true,
    estimatedCost: 150000,
    isCustom: true,
  };
  const evMonth = evaluateComponent(monthOnly, 12000, 35, "2026-12-16");
  assert.equal(Number.isNaN(evMonth.remainingPct), false);
  assert.equal(evMonth.triggerBy, "time");
  assert.ok(evMonth.status === "Segera Ganti" || evMonth.status === "Terlewat");

  // 2. KM-only custom component (intervalKm = 4000, intervalMonths = 0)
  const kmOnly = {
    id: "custom-rantai",
    name: "Rantai Gold Kustom",
    category: "CVT & Penggerak" as const,
    intervalKm: 4000,
    intervalMonths: 0,
    lastServiceKm: 10000,
    lastServiceDate: "2026-12-01",
    hasServiceHistory: true,
    estimatedCost: 220000,
    isCustom: true,
  };
  const evKm = evaluateComponent(kmOnly, 12000, 35, "2026-12-16");
  assert.equal(Number.isNaN(evKm.remainingPct), false);
  assert.equal(evKm.triggerBy, "km");
  assert.equal(evKm.remainingPct, 50);

  // 3. Unrecorded custom component -> "Belum dicatat", excluded from .ics & upcoming cost
  const unrecordedCustom = {
    id: "custom-unrec",
    name: "Filter Oli Kustom",
    category: "Mesin & Pelumas" as const,
    intervalKm: 5000,
    intervalMonths: 6,
    lastServiceKm: 0,
    lastServiceDate: "",
    hasServiceHistory: false,
    estimatedCost: 45000,
    isCustom: true,
  };
  const evUnrec = evaluateComponent(unrecordedCustom, 12000, 35, "2026-12-16");
  assert.equal(evUnrec.status, "Belum dicatat");

  const extra = {
    id: "custom-oli2",
    name: "Oli Sok Kustom",
    category: "Pengereman & Ban" as const,
    intervalKm: 15000,
    intervalMonths: 12,
    lastServiceKm: 11000,
    lastServiceDate: "2026-11-01",
    hasServiceHistory: true,
    estimatedCost: 95000,
    isCustom: true,
  };
  const evExtra = evaluateComponent(extra, 12000, 35, "2026-12-16");

  const evals = [evMonth, evKm, evUnrec, evExtra];
  const summary = calculateHealthSummary(evals);
  assert.equal(summary.recordedCount, 3);
  assert.equal(summary.isEnoughData, true);
  assert.equal(Number.isNaN(calculateUpcomingCost60Days(evals)), false);

  const bike = makeVehicle({
    currentOdometer: 12000,
    components: [monthOnly, kmOnly, unrecordedCustom, extra],
  });
  const ics = buildServiceReminderIcsContent(bike, evals);
  assert.ok(ics.includes("Lampu LED Kustom"));
  assert.ok(ics.includes("Rantai Gold Kustom"));
  assert.equal(ics.includes("Filter Oli Kustom"), false);

  // 4. JSON backup round-trip preserves isCustom
  const jsonText = JSON.stringify({
    app: "rawatmotor",
    version: 2,
    exportedAt: "2026-12-16T00:00:00Z",
    data: {
      version: 2,
      activeVehicleId: bike.id,
      hasSampleData: false,
      lastBackupAt: null,
      vehicles: [bike],
    },
  });
  const parsed = parseBackupPayloadText(jsonText);
  assert.equal(parsed.store.vehicles[0].components[0].isCustom, true);
  assert.equal(parsed.store.vehicles[0].components[2].hasServiceHistory, false);
});
