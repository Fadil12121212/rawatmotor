export type VehicleCategory =
  | "matic-air"
  | "matic-liquid"
  | "matic-europe"
  | "bebek"
  | "sport-naked"
  | "trail-dual"
  | "2-tak"
  | "motor-listrik"
  | "sport-liquid"; // legacy alias for backward compatibility

export type VehicleClass = VehicleCategory;

export type PaintColorId =
  | "teal"
  | "black"
  | "white"
  | "red"
  | "blue"
  | "yellow";

export type ComponentCategory =
  | "Mesin & Pelumas"
  | "CVT & Penggerak"
  | "Pengereman & Ban"
  | "Pendingin & Mesin"
  | "Kelistrikan";

export type ComponentStatus = "Aman" | "Segera Ganti" | "Terlewat" | "Belum dicatat";

export interface MaintenanceComponent {
  id: string;
  name: string;
  category: ComponentCategory;
  intervalKm: number;
  intervalMonths: number;
  defaultIntervalKm?: number;
  defaultIntervalMonths?: number;
  lastServiceKm: number;
  lastServiceDate: string; // YYYY-MM-DD, or "" when date is unset
  hasServiceHistory?: boolean;
  estimatedCost: number;
  notes?: string;
  isCustom?: boolean;
}

export interface ServiceLogItem {
  componentId: string;
  componentName: string;
  cost: number;
}

export interface ServiceLog {
  id: string;
  date: string; // YYYY-MM-DD
  odometer: number;
  workshop: string;
  items: ServiceLogItem[];
  totalCost: number;
  notes: string;
  workshopSessionCode?: string;
  mechanicVerified?: boolean;
}

export interface FuelLog {
  id: string;
  date: string; // YYYY-MM-DD
  odometer: number;
  odometerKm?: number;
  distanceKm?: number;
  fuelType: string;
  pricePerLiter: number;
  liters: number;
  totalCost: number;
  isFullTank: boolean;
}

export interface OdometerPoint {
  id: string;
  date: string; // YYYY-MM-DD
  odometer: number;
  note?: string;
}

export interface RoutePoint {
  lat: number;
  lon: number;
}

export interface TripLog {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  distanceKm: number;
  durationMinutes: number;
  avgSpeedKmh: number;
  startOdometer: number;
  endOdometer: number;
  routePoints?: RoutePoint[];
  routeName?: string;
}

export interface BikeSpecs {
  ccOrWatt?: string;
  ccOrPower?: string;
  engineConfig?: string;
  compressionRatio?: string;
  recommendedRon?: string;
  oilSpec?: string;
  coolingSystem?: string;
  driveType?: string;
  engineOilVolume: string;
  gearOilVolume: string;
  coolantVolume: string;
  frontTire: string;
  rearTire: string;
  tirePressure: string;
  tirePressureSolo?: string;
  tirePressurePillion?: string;
  sparkPlug: string;
  batterySpec?: string;
  fuelOrBatterySpec?: string;
  fuelOrBatteryCapacity?: string;
}

export interface PinPosition {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
}

export interface Vehicle {
  id: string;
  name: string;
  plateNumber: string;
  vehicleClass: VehicleClass;
  modelId?: string;
  specs?: BikeSpecs;
  paintColor?: PaintColorId;
  pinPositions?: Record<string, PinPosition>;
  stnkAnnualExpiry?: string; // YYYY-MM-DD
  stnkFiveYearExpiry?: string; // YYYY-MM-DD
  simExpiry?: string; // YYYY-MM-DD
  annualTaxEstimate?: number;
  year: number;
  currentOdometer: number;
  dailyKmFallback: number;
  components: MaintenanceComponent[];
  serviceLogs: ServiceLog[];
  fuelLogs: FuelLog[];
  odometerHistory: OdometerPoint[];
  tripLogs?: TripLog[];
  createdAt: string;
}

export interface RawatMotorStore {
  version: 2;
  activeVehicleId: string | null;
  vehicles: Vehicle[];
  hasSampleData: boolean;
  lastBackupAt: string | null;
}

export interface RawatMotorBackupPayload {
  app: "rawatmotor";
  version: 2;
  exportedAt: string;
  data: RawatMotorStore & {
    theme?: string;
  };
  photos?: Record<string, string>;
}

export interface ComponentEvaluation {
  component: MaintenanceComponent;
  kmUsed: number;
  kmSinceReplaced: number;
  kmRemaining: number;
  daysElapsed: number;
  daysSinceReplaced: number;
  daysSinceReplacedLabel: string;
  lastReplacedFormatted: string;
  daysRemaining: number;
  kmRatio: number;
  timeRatio: number;
  maxRatio: number;
  remainingPct: number;
  status: ComponentStatus;
  triggerBy: "km" | "time";
  triggerLabel: string;
  nextServiceDate: string; // YYYY-MM-DD
  dueDateFormatted: string;
  dueReason: string;
  estimatedDaysUntilDue: number;
  isRecorded: boolean;
  isDateUnset: boolean;
}

export interface HealthSummary {
  score: number | null;
  recordedCount: number;
  totalCount: number;
  isEnoughData: boolean;
}

export interface FuelSegment {
  id: string;
  date: string;
  startOdometer: number;
  endOdometer: number;
  distanceKm: number;
  liters: number;
  totalCost: number;
  kmPerLiter: number;
  costPerKm: number;
  fuelType: string;
}
