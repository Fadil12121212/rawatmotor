export type VehicleClass =
  | "matic-air"
  | "matic-liquid"
  | "bebek"
  | "sport-liquid";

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

export type ComponentStatus = "Aman" | "Segera Ganti" | "Terlewat";

export interface MaintenanceComponent {
  id: string;
  name: string;
  category: ComponentCategory;
  intervalKm: number;
  intervalMonths: number;
  lastServiceKm: number;
  lastServiceDate: string; // YYYY-MM-DD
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
}

export interface FuelLog {
  id: string;
  date: string; // YYYY-MM-DD
  odometer: number;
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

export interface TripLog {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  distanceKm: number;
  durationMinutes: number;
  avgSpeedKmh: number;
  startOdometer: number;
  endOdometer: number;
}

export interface BikeSpecs {
  engineOilVolume: string;
  gearOilVolume: string;
  coolantVolume: string;
  frontTire: string;
  rearTire: string;
  tirePressure: string;
  sparkPlug: string;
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
  kmRemaining: number;
  daysElapsed: number;
  daysRemaining: number;
  kmRatio: number;
  timeRatio: number;
  maxRatio: number;
  remainingPct: number;
  status: ComponentStatus;
  triggerBy: "km" | "time";
  triggerLabel: string;
  nextServiceDate: string; // YYYY-MM-DD
  estimatedDaysUntilDue: number;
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
