import type {
  ComponentCategory,
  ComponentEvaluation,
  ComponentStatus,
  FuelLog,
  FuelSegment,
  HealthSummary,
  MaintenanceComponent,
  ServiceLog,
  Vehicle,
} from "@/types/rawatmotor";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function createUniqueId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function diffDays(fromISO: string, toISO: string): number {
  const from = new Date(`${fromISO}T00:00:00`).getTime();
  const to = new Date(`${toISO}T00:00:00`).getTime();
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.max(0, Math.round((to - from) / MS_PER_DAY));
}

export function addDaysISO(fromISO: string, days: number): string {
  const base = new Date(`${fromISO}T00:00:00`);
  if (Number.isNaN(base.getTime())) return getTodayISO();
  base.setDate(base.getDate() + Math.round(days));
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, "0");
  const d = String(base.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatNumber(val: number, decimals = 0): string {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function formatDateID(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function calculateDynamicDailyKm(vehicle: Vehicle): {
  dailyKm: number;
  isDynamic: boolean;
} {
  const points = [
    ...vehicle.odometerHistory.map((p) => ({ date: p.date, odo: p.odometer })),
    ...vehicle.serviceLogs.map((s) => ({ date: s.date, odo: s.odometer })),
    ...vehicle.fuelLogs.map((f) => ({ date: f.date, odo: f.odometer })),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.odo - b.odo);

  if (points.length >= 2) {
    const first = points[0];
    const last = points[points.length - 1];
    const days = diffDays(first.date, last.date);
    const kmDiff = last.odo - first.odo;
    if (days >= 1 && kmDiff > 0) {
      const avg = kmDiff / days;
      if (avg >= 5 && avg <= 300) {
        return { dailyKm: Math.round(avg * 10) / 10, isDynamic: true };
      }
      if (avg > 300) {
        return { dailyKm: 300, isDynamic: true };
      }
      if (avg > 0 && avg < 5) {
        return { dailyKm: 5, isDynamic: true };
      }
    }
  }

  return {
    dailyKm: vehicle.dailyKmFallback > 0 ? vehicle.dailyKmFallback : 35,
    isDynamic: false,
  };
}

export function calculateAdaptiveDailyKm(
  fuelLogs: FuelLog[],
  fallbackDailyKm: number
): { dailyKm: number; isFromFuelLogs: boolean } {
  const valid = (fuelLogs ?? [])
    .filter((f) => (f.odometerKm ?? f.odometer) > 0 && Boolean(f.date))
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.odometerKm ?? a.odometer) - (b.odometerKm ?? b.odometer)
    );

  if (valid.length >= 2) {
    const first = valid[0];
    const last = valid[valid.length - 1];
    const deltaDays = diffDays(first.date, last.date);
    const deltaKm =
      (last.odometerKm ?? last.odometer) - (first.odometerKm ?? first.odometer);

    if (deltaDays >= 3 && deltaKm > 0) {
      const rawDailyKm = deltaKm / deltaDays;
      const clamped = Math.min(250, Math.max(5, rawDailyKm));
      return {
        dailyKm: Math.round(clamped * 10) / 10,
        isFromFuelLogs: true,
      };
    }
  }

  return {
    dailyKm: fallbackDailyKm > 0 ? fallbackDailyKm : 35,
    isFromFuelLogs: false,
  };
}

export function resolveComponentHasHistory(
  component: MaintenanceComponent,
  vehicle?: Pick<Vehicle, "currentOdometer" | "serviceLogs">
): boolean {
  if (component.hasServiceHistory === false) return false;
  if (component.hasServiceHistory === true) return true;

  if (!vehicle) return true;

  // Legacy migration (read-only derivation):
  // Bike > 3.000 km with lastServiceKm === 0 and no matching service log is unrecorded.
  // Bikes <= 3.000 km (including <= 500 km from factory) remain recorded.
  if (component.lastServiceKm === 0 && vehicle.currentOdometer > 3000) {
    const hasLog = (vehicle.serviceLogs ?? []).some((log: ServiceLog) =>
      log.items.some(
        (item) =>
          item.componentId === component.id ||
          item.componentName === component.name
      )
    );
    return hasLog;
  }

  return true;
}

export function applyLegacyHistoryDerivation(vehicle: Vehicle): Vehicle {
  return {
    ...vehicle,
    components: (vehicle.components ?? []).map((comp) => {
      if (comp.hasServiceHistory !== undefined) return comp;
      return {
        ...comp,
        hasServiceHistory: resolveComponentHasHistory(comp, vehicle),
      };
    }),
  };
}

export function evaluateComponent(
  component: MaintenanceComponent,
  currentOdometer: number,
  dailyKm: number,
  todayISO: string = getTodayISO(),
  vehicleContext?: Pick<Vehicle, "currentOdometer" | "serviceLogs">
): ComponentEvaluation {
  const isRecorded = resolveComponentHasHistory(component, vehicleContext);
  const hasKmInterval = component.intervalKm > 0;
  const hasMonthInterval = component.intervalMonths > 0;
  const totalIntervalDays = hasMonthInterval
    ? Math.max(1, component.intervalMonths * 30.4)
    : 0;
  const isDateUnset =
    !hasMonthInterval ||
    !component.lastServiceDate ||
    component.lastServiceDate.trim() === "";

  if (!isRecorded) {
    return {
      component,
      kmUsed: 0,
      kmSinceReplaced: 0,
      kmRemaining: hasKmInterval ? component.intervalKm : 0,
      daysElapsed: 0,
      daysSinceReplaced: 0,
      daysSinceReplacedLabel: "Belum dicatat",
      lastReplacedFormatted: "Belum dicatat",
      daysRemaining: hasMonthInterval ? Math.round(totalIntervalDays) : 0,
      kmRatio: 0,
      timeRatio: 0,
      maxRatio: 0,
      remainingPct: 100,
      status: "Belum dicatat",
      triggerBy: hasKmInterval ? "km" : "time",
      triggerLabel: "Belum ada riwayat ganti",
      nextServiceDate: todayISO,
      dueDateFormatted: "Belum dijadwalkan",
      dueReason: "Belum ada riwayat ganti",
      estimatedDaysUntilDue: 9999,
      isRecorded: false,
      isDateUnset,
    };
  }

  const kmUsed = Math.max(0, currentOdometer - component.lastServiceKm);
  const kmRemaining = hasKmInterval ? component.intervalKm - kmUsed : 0;
  const kmRatio = hasKmInterval ? kmUsed / component.intervalKm : 0;

  const daysElapsed = isDateUnset
    ? 0
    : diffDays(component.lastServiceDate, todayISO);
  const daysRemaining = isDateUnset
    ? 0
    : Math.round(totalIntervalDays - daysElapsed);
  const timeRatio =
    isDateUnset || totalIntervalDays <= 0 ? 0 : daysElapsed / totalIntervalDays;

  const maxRatio = Math.max(kmRatio, timeRatio);
  const triggerBy: "km" | "time" =
    !hasMonthInterval || isDateUnset
      ? "km"
      : !hasKmInterval
        ? "time"
        : kmRatio >= timeRatio
          ? "km"
          : "time";

  let remainingPct: number;
  if (maxRatio >= 1) {
    remainingPct = 0;
  } else {
    remainingPct = Math.max(1, Math.round((1 - maxRatio) * 100));
  }

  let status: ComponentStatus;
  if (remainingPct <= 0) {
    status = "Terlewat";
  } else if (remainingPct <= 25) {
    status = "Segera Ganti";
  } else {
    status = "Aman";
  }

  let triggerLabel: string;
  if (triggerBy === "km") {
    triggerLabel =
      kmRemaining <= 0
        ? `Terlewat ${formatNumber(Math.abs(kmRemaining))} km`
        : `Sisa ${formatNumber(kmRemaining)} km`;
  } else {
    triggerLabel =
      daysRemaining <= 0
        ? `Terlewat ${formatNumber(Math.abs(daysRemaining))} hari`
        : `Jatuh tempo ${formatNumber(daysRemaining)} hari lagi`;
  }

  const effectiveDailyKm = Math.max(5, dailyKm);
  const daysUntilKmDue = !hasKmInterval
    ? 9999
    : kmRemaining <= 0
      ? 0
      : Math.ceil(kmRemaining / effectiveDailyKm);
  const daysUntilTimeDue = isDateUnset ? 9999 : Math.max(0, daysRemaining);
  const estimatedDaysUntilDue =
    hasKmInterval && !isDateUnset
      ? Math.min(daysUntilKmDue, daysUntilTimeDue)
      : hasKmInterval
        ? daysUntilKmDue
        : daysUntilTimeDue;
  const nextServiceDate = addDaysISO(todayISO, estimatedDaysUntilDue);

  const daysSinceReplaced = daysElapsed;
  const daysSinceReplacedLabel = isDateUnset
    ? "Waktu belum diatur"
    : daysSinceReplaced <= 0
      ? "Hari ini"
      : `${formatNumber(daysSinceReplaced)} hari lalu`;
  const lastReplacedFormatted = isDateUnset
    ? "Waktu belum diatur"
    : formatDateID(component.lastServiceDate);
  const dueDateFormatted = formatDateID(nextServiceDate);
  const dueReason = isDateUnset
    ? "Berdasarkan KM (waktu belum diatur)"
    : triggerBy === "km"
      ? "Batas KM lebih dekat"
      : "Batas waktu bulan lebih dekat";

  return {
    component,
    kmUsed,
    kmSinceReplaced: kmUsed,
    kmRemaining,
    daysElapsed,
    daysSinceReplaced,
    daysSinceReplacedLabel,
    lastReplacedFormatted,
    daysRemaining,
    kmRatio,
    timeRatio,
    maxRatio,
    remainingPct,
    status,
    triggerBy,
    triggerLabel,
    nextServiceDate,
    dueDateFormatted,
    dueReason,
    estimatedDaysUntilDue,
    isRecorded: true,
    isDateUnset,
  };
}

const CATEGORY_WEIGHT: Record<ComponentCategory, number> = {
  "Mesin & Pelumas": 1.5,
  "Pengereman & Ban": 1.5,
  "Pendingin & Mesin": 1.2,
  "CVT & Penggerak": 1.2,
  Kelistrikan: 1.0,
};

export function calculateHealthSummary(
  evaluations: ComponentEvaluation[]
): HealthSummary {
  const totalCount = evaluations.length;
  const recorded = evaluations.filter((ev) => ev.status !== "Belum dicatat");
  const recordedCount = recorded.length;

  if (recordedCount < 3) {
    return {
      score: null,
      recordedCount,
      totalCount,
      isEnoughData: false,
    };
  }

  let weightedSum = 0;
  let totalWeight = 0;

  for (const ev of recorded) {
    const w = CATEGORY_WEIGHT[ev.component.category] ?? 1.0;
    const score = ev.status === "Terlewat" ? 0 : ev.remainingPct;
    weightedSum += score * w;
    totalWeight += w;
  }

  const score = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 100;

  return {
    score,
    recordedCount,
    totalCount,
    isEnoughData: true,
  };
}

export function calculateHealthScore(
  evaluations: ComponentEvaluation[]
): number {
  const recorded = evaluations.filter((ev) => ev.status !== "Belum dicatat");
  if (recorded.length === 0) return 100;
  let weightedSum = 0;
  let totalWeight = 0;

  for (const ev of recorded) {
    const w = CATEGORY_WEIGHT[ev.component.category] ?? 1.0;
    const score = ev.status === "Terlewat" ? 0 : ev.remainingPct;
    weightedSum += score * w;
    totalWeight += w;
  }

  return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 100;
}

const STATUS_SORT_ORDER: Record<ComponentStatus, number> = {
  Terlewat: 0,
  "Segera Ganti": 1,
  Aman: 2,
  "Belum dicatat": 3,
};

export function sortEvaluationsForDisplay(
  evaluations: ComponentEvaluation[]
): ComponentEvaluation[] {
  return [...evaluations].sort((a, b) => {
    const orderDiff = STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status];
    if (orderDiff !== 0) return orderDiff;
    return a.remainingPct - b.remainingPct;
  });
}

export function isBrakeComponent(component: MaintenanceComponent): boolean {
  const lower = component.name.toLowerCase();
  return (
    lower.includes("rem") ||
    lower.includes("brake") ||
    component.category === "Pengereman & Ban"
  );
}

export function getCriticalBrakeAlerts(
  evaluations: ComponentEvaluation[]
): ComponentEvaluation[] {
  return evaluations.filter(
    (ev) =>
      ev.status !== "Belum dicatat" &&
      (ev.component.name.toLowerCase().includes("rem") ||
        ev.component.name.toLowerCase().includes("brake")) &&
      ev.remainingPct <= 20
  );
}

export function getUnrecordedBrakeAlerts(
  evaluations: ComponentEvaluation[]
): ComponentEvaluation[] {
  return evaluations.filter(
    (ev) =>
      ev.status === "Belum dicatat" &&
      (ev.component.name.toLowerCase().includes("rem") ||
        ev.component.name.toLowerCase().includes("brake"))
  );
}

export function calculateUpcomingCost60Days(
  evaluations: ComponentEvaluation[]
): number {
  return evaluations
    .filter(
      (ev) =>
        ev.status !== "Belum dicatat" &&
        (ev.status === "Terlewat" || ev.estimatedDaysUntilDue <= 60)
    )
    .reduce((sum, ev) => sum + ev.component.estimatedCost, 0);
}

/**
 * Full-to-Full Fuel Efficiency Algorithm:
 * Sorts logs ascending by odometer. Calculates km/L and Rp/km only across
 * complete segments bounded by two `isFullTank === true` entries, summing any
 * partial refills that occurred in between.
 */
export function calculateFuelSegments(fuelLogs: FuelLog[]): {
  segments: FuelSegment[];
  averageKmPerLiter: number | null;
  averageCostPerKm: number | null;
} {
  if (fuelLogs.length < 2) {
    return {
      segments: [],
      averageKmPerLiter: null,
      averageCostPerKm: null,
    };
  }

  const getOdo = (l: FuelLog) => l.odometerKm ?? l.odometer;

  const sorted = [...fuelLogs].sort(
    (a, b) => getOdo(a) - getOdo(b) || a.date.localeCompare(b.date)
  );

  const segments: FuelSegment[] = [];
  let lastFullIndex = -1;

  for (let i = 0; i < sorted.length; i++) {
    const log = sorted[i];
    if (!log.isFullTank) continue;

    if (lastFullIndex !== -1) {
      const startLog = sorted[lastFullIndex];
      const startOdo = getOdo(startLog);
      const endOdo = getOdo(log);
      const odoDiff = endOdo - startOdo;

      let fallbackDistance = 0;
      let segmentLiters = 0;
      let segmentCost = 0;
      for (let j = lastFullIndex + 1; j <= i; j++) {
        segmentLiters += sorted[j].liters;
        segmentCost += sorted[j].totalCost;
        fallbackDistance += sorted[j].distanceKm ?? 0;
      }

      const distanceKm = odoDiff > 0 ? odoDiff : fallbackDistance;

      if (distanceKm > 0 && segmentLiters > 0) {
        segments.push({
          id: log.id,
          date: log.date,
          startOdometer: startOdo,
          endOdometer: endOdo,
          distanceKm,
          liters: Math.round(segmentLiters * 100) / 100,
          totalCost: segmentCost,
          kmPerLiter: Math.round((distanceKm / segmentLiters) * 10) / 10,
          costPerKm: Math.round(segmentCost / distanceKm),
          fuelType: log.fuelType,
        });
      }
    }

    lastFullIndex = i;
  }

  if (segments.length === 0) {
    return {
      segments: [],
      averageKmPerLiter: null,
      averageCostPerKm: null,
    };
  }

  const totalDist = segments.reduce((acc, s) => acc + s.distanceKm, 0);
  const totalLiters = segments.reduce((acc, s) => acc + s.liters, 0);
  const totalCost = segments.reduce((acc, s) => acc + s.totalCost, 0);

  return {
    segments,
    averageKmPerLiter:
      totalLiters > 0 ? Math.round((totalDist / totalLiters) * 10) / 10 : null,
    averageCostPerKm: totalDist > 0 ? Math.round(totalCost / totalDist) : null,
  };
}

export interface MonthlyExpensePoint {
  monthKey: string; // YYYY-MM
  label: string; // e.g. "Jul"
  serviceCost: number;
  fuelCost: number;
}

export function calculateMonthlyExpenses(
  vehicle: Vehicle,
  monthsCount = 6
): MonthlyExpensePoint[] {
  const now = new Date();
  const buckets: MonthlyExpensePoint[] = [];
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
    buckets.push({
      monthKey: key,
      label: monthNames[d.getMonth()],
      serviceCost: 0,
      fuelCost: 0,
    });
  }

  const map = new Map(buckets.map((b) => [b.monthKey, b]));

  for (const s of vehicle.serviceLogs) {
    const key = s.date.slice(0, 7);
    const bucket = map.get(key);
    if (bucket) bucket.serviceCost += s.totalCost;
  }

  for (const f of vehicle.fuelLogs) {
    const key = f.date.slice(0, 7);
    const bucket = map.get(key);
    if (bucket) bucket.fuelCost += f.totalCost;
  }

  return buckets;
}

export interface VehicleTcoSummary {
  totalService: number;
  totalFuel: number;
  annualTax: number;
  totalTco: number;
  monthlyAverage: number;
  realCostPerKm: number | null;
  averageKmPerLiter: number | null;
  spanKm: number;
  spanMonths: number;
}

export function calculateVehicleTco(
  vehicle: Vehicle,
  todayISO: string = getTodayISO()
): VehicleTcoSummary {
  const totalService = (vehicle.serviceLogs ?? []).reduce(
    (sum, s) => sum + (s.totalCost || 0),
    0
  );
  const totalFuel = (vehicle.fuelLogs ?? []).reduce(
    (sum, f) => sum + (f.totalCost || 0),
    0
  );
  const annualTax = Math.max(0, Math.round(vehicle.annualTaxEstimate ?? 0));
  const totalTco = totalService + totalFuel + annualTax;

  const dateCandidates = [
    vehicle.createdAt,
    ...(vehicle.serviceLogs ?? []).map((s) => s.date),
    ...(vehicle.fuelLogs ?? []).map((f) => f.date),
    ...(vehicle.tripLogs ?? []).map((t) => t.date),
  ]
    .filter((d): d is string => Boolean(d))
    .sort();

  const earliestDate = dateCandidates[0] ?? todayISO;
  const elapsedDays = Math.max(30, diffDays(earliestDate, todayISO));
  const spanMonths = Math.max(1, Math.round((elapsedDays / 30.4) * 10) / 10);
  const monthlyAverage = Math.round(totalTco / Math.max(1, Math.round(spanMonths)));

  const odoPoints = [
    ...(vehicle.fuelLogs ?? []).map((f) => f.odometerKm ?? f.odometer),
    ...(vehicle.serviceLogs ?? []).map((s) => s.odometer),
    ...(vehicle.tripLogs ?? []).map((t) => t.endOdometer),
    vehicle.currentOdometer,
  ].filter((n) => n > 0);

  const minOdo = odoPoints.length > 0 ? Math.min(...odoPoints) : 0;
  const maxOdo = odoPoints.length > 0 ? Math.max(...odoPoints) : 0;
  const spanKm =
    maxOdo > minOdo
      ? maxOdo - minOdo
      : (vehicle.tripLogs ?? []).reduce((sum, t) => sum + t.distanceKm, 0);

  const fuelMetrics = calculateFuelSegments(vehicle.fuelLogs ?? []);
  const realCostPerKm =
    spanKm > 0
      ? Math.round((totalService + totalFuel) / spanKm)
      : fuelMetrics.averageCostPerKm;

  return {
    totalService,
    totalFuel,
    annualTax,
    totalTco,
    monthlyAverage,
    realCostPerKm,
    averageKmPerLiter: fuelMetrics.averageKmPerLiter,
    spanKm,
    spanMonths,
  };
}
