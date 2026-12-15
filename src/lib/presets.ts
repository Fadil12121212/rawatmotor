import {
  ComponentCategory,
  MaintenanceComponent,
  PaintColorId,
  VehicleClass,
} from "@/types/rawatmotor";

export interface PaintSwatch {
  id: PaintColorId;
  label: string;
  hex: string;
  textOnColor: string;
}

export const PAINT_SWATCHES: PaintSwatch[] = [
  { id: "teal", label: "Teal", hex: "#0F766E", textOnColor: "#FFFFFF" },
  { id: "black", label: "Hitam Doff", hex: "#27272A", textOnColor: "#FFFFFF" },
  {
    id: "white",
    label: "Putih Mutiara",
    hex: "#E4E4E7",
    textOnColor: "#18181B",
  },
  { id: "red", label: "Merah", hex: "#DC2626", textOnColor: "#FFFFFF" },
  { id: "blue", label: "Biru", hex: "#2563EB", textOnColor: "#FFFFFF" },
  { id: "yellow", label: "Kuning", hex: "#EAB308", textOnColor: "#18181B" },
];

export function getPaintSwatch(id?: PaintColorId): PaintSwatch {
  return PAINT_SWATCHES.find((p) => p.id === id) ?? PAINT_SWATCHES[0];
}

export interface VehicleClassMeta {
  id: VehicleClass;
  label: string;
  shortLabel: string;
  examples: string;
}

export const VEHICLE_CLASSES: VehicleClassMeta[] = [
  {
    id: "matic-air",
    label: "Matic Air-Cooled",
    shortLabel: "Matic Udara",
    examples: "BeAT, Scoopy, Genio, Mio M3, Fazzio",
  },
  {
    id: "matic-liquid",
    label: "Matic Liquid-Cooled",
    shortLabel: "Matic Radiator",
    examples: "Vario 125/160, PCX, ADV, NMAX, Aerox, Lexi",
  },
  {
    id: "bebek",
    label: "Bebek / Underbone",
    shortLabel: "Bebek",
    examples: "Supra X 125, Revo, Jupiter Z1, Vega",
  },
  {
    id: "sport-liquid",
    label: "Sport / Kopling Liquid-Cooled",
    shortLabel: "Sport Radiator",
    examples: "CBR150R, CB150R, R15, Vixion, Satria FU, GSX",
  },
];

export const COMPONENT_CATEGORIES: ComponentCategory[] = [
  "Mesin & Pelumas",
  "CVT & Penggerak",
  "Pengereman & Ban",
  "Pendingin & Mesin",
  "Kelistrikan",
];

interface ComponentPresetItem {
  key: string;
  name: string;
  category: ComponentCategory;
  intervalKm: number;
  intervalMonths: number;
  estimatedCost: number;
}

const MATIC_AIR_PRESETS: ComponentPresetItem[] = [
  {
    key: "oli-mesin",
    name: "Oli Mesin",
    category: "Mesin & Pelumas",
    intervalKm: 2500,
    intervalMonths: 2,
    estimatedCost: 65000,
  },
  {
    key: "oli-gardan",
    name: "Oli Gardan / Transmisi",
    category: "Mesin & Pelumas",
    intervalKm: 7500,
    intervalMonths: 6,
    estimatedCost: 25000,
  },
  {
    key: "servis-cvt",
    name: "Servis & Bersih Ruang CVT",
    category: "CVT & Penggerak",
    intervalKm: 8000,
    intervalMonths: 8,
    estimatedCost: 60000,
  },
  {
    key: "busi",
    name: "Busi Standar",
    category: "Kelistrikan",
    intervalKm: 8000,
    intervalMonths: 8,
    estimatedCost: 25000,
  },
  {
    key: "filter-udara",
    name: "Filter Udara",
    category: "Mesin & Pelumas",
    intervalKm: 14000,
    intervalMonths: 12,
    estimatedCost: 55000,
  },
  {
    key: "kampas-rem-depan",
    name: "Kampas Rem Depan",
    category: "Pengereman & Ban",
    intervalKm: 14000,
    intervalMonths: 14,
    estimatedCost: 65000,
  },
  {
    key: "kampas-rem-belakang",
    name: "Kampas Rem Belakang",
    category: "Pengereman & Ban",
    intervalKm: 16000,
    intervalMonths: 16,
    estimatedCost: 60000,
  },
  {
    key: "aki-mf",
    name: "Aki / Baterai MF",
    category: "Kelistrikan",
    intervalKm: 20000,
    intervalMonths: 20,
    estimatedCost: 230000,
  },
  {
    key: "minyak-rem",
    name: "Minyak Rem DOT 3/4",
    category: "Pengereman & Ban",
    intervalKm: 24000,
    intervalMonths: 24,
    estimatedCost: 35000,
  },
  {
    key: "vbelt-roller",
    name: "V-Belt & Roller CVT Set",
    category: "CVT & Penggerak",
    intervalKm: 24000,
    intervalMonths: 24,
    estimatedCost: 185000,
  },
  {
    key: "ban-set",
    name: "Ban Depan & Belakang",
    category: "Pengereman & Ban",
    intervalKm: 22000,
    intervalMonths: 24,
    estimatedCost: 450000,
  },
];

const COOLANT_ITEM: ComponentPresetItem = {
  key: "air-radiator",
  name: "Air Radiator / Coolant",
  category: "Pendingin & Mesin",
  intervalKm: 15000,
  intervalMonths: 15,
  estimatedCost: 45000,
};

const BEBEK_PRESETS: ComponentPresetItem[] = [
  {
    key: "oli-mesin",
    name: "Oli Mesin",
    category: "Mesin & Pelumas",
    intervalKm: 2500,
    intervalMonths: 2,
    estimatedCost: 65000,
  },
  {
    key: "busi",
    name: "Busi Standar",
    category: "Kelistrikan",
    intervalKm: 8000,
    intervalMonths: 8,
    estimatedCost: 25000,
  },
  {
    key: "filter-udara",
    name: "Filter Udara",
    category: "Mesin & Pelumas",
    intervalKm: 14000,
    intervalMonths: 12,
    estimatedCost: 55000,
  },
  {
    key: "kampas-rem-depan",
    name: "Kampas Rem Depan",
    category: "Pengereman & Ban",
    intervalKm: 14000,
    intervalMonths: 14,
    estimatedCost: 65000,
  },
  {
    key: "kampas-rem-belakang",
    name: "Kampas Rem Belakang",
    category: "Pengereman & Ban",
    intervalKm: 16000,
    intervalMonths: 16,
    estimatedCost: 60000,
  },
  {
    key: "rantai-gir",
    name: "Rantai & Gir Set",
    category: "CVT & Penggerak",
    intervalKm: 18000,
    intervalMonths: 18,
    estimatedCost: 180000,
  },
  {
    key: "aki-mf",
    name: "Aki / Baterai MF",
    category: "Kelistrikan",
    intervalKm: 20000,
    intervalMonths: 20,
    estimatedCost: 230000,
  },
  {
    key: "minyak-rem",
    name: "Minyak Rem DOT 3/4",
    category: "Pengereman & Ban",
    intervalKm: 24000,
    intervalMonths: 24,
    estimatedCost: 35000,
  },
  {
    key: "ban-set",
    name: "Ban Depan & Belakang",
    category: "Pengereman & Ban",
    intervalKm: 22000,
    intervalMonths: 24,
    estimatedCost: 450000,
  },
];

const SPORT_LIQUID_PRESETS: ComponentPresetItem[] = [
  {
    key: "oli-mesin",
    name: "Oli Mesin",
    category: "Mesin & Pelumas",
    intervalKm: 2500,
    intervalMonths: 2,
    estimatedCost: 75000,
  },
  {
    key: "busi",
    name: "Busi Standar",
    category: "Kelistrikan",
    intervalKm: 8000,
    intervalMonths: 8,
    estimatedCost: 30000,
  },
  {
    key: "filter-udara",
    name: "Filter Udara",
    category: "Mesin & Pelumas",
    intervalKm: 14000,
    intervalMonths: 12,
    estimatedCost: 65000,
  },
  COOLANT_ITEM,
  {
    key: "kampas-rem-depan",
    name: "Kampas Rem Depan",
    category: "Pengereman & Ban",
    intervalKm: 14000,
    intervalMonths: 14,
    estimatedCost: 70000,
  },
  {
    key: "kampas-rem-belakang",
    name: "Kampas Rem Belakang",
    category: "Pengereman & Ban",
    intervalKm: 16000,
    intervalMonths: 16,
    estimatedCost: 65000,
  },
  {
    key: "rantai-gir",
    name: "Rantai & Gir Set",
    category: "CVT & Penggerak",
    intervalKm: 18000,
    intervalMonths: 18,
    estimatedCost: 195000,
  },
  {
    key: "aki-mf",
    name: "Aki / Baterai MF",
    category: "Kelistrikan",
    intervalKm: 20000,
    intervalMonths: 20,
    estimatedCost: 240000,
  },
  {
    key: "minyak-rem",
    name: "Minyak Rem DOT 3/4",
    category: "Pengereman & Ban",
    intervalKm: 24000,
    intervalMonths: 24,
    estimatedCost: 35000,
  },
  {
    key: "ban-set",
    name: "Ban Depan & Belakang",
    category: "Pengereman & Ban",
    intervalKm: 22000,
    intervalMonths: 24,
    estimatedCost: 520000,
  },
  {
    key: "kampas-kopling",
    name: "Kampas Kopling Set",
    category: "CVT & Penggerak",
    intervalKm: 28000,
    intervalMonths: 28,
    estimatedCost: 250000,
  },
];

export function createPresetComponents(
  vehicleClass: VehicleClass,
  currentOdometer: number,
  referenceDate: string
): MaintenanceComponent[] {
  let base: ComponentPresetItem[];
  switch (vehicleClass) {
    case "matic-air":
      base = MATIC_AIR_PRESETS;
      break;
    case "matic-liquid":
      base = [...MATIC_AIR_PRESETS, COOLANT_ITEM];
      break;
    case "bebek":
      base = BEBEK_PRESETS;
      break;
    case "sport-liquid":
      base = SPORT_LIQUID_PRESETS;
      break;
  }

  return base.map((item) => ({
    id: `${item.key}-${Math.random().toString(36).slice(2, 7)}`,
    name: item.name,
    category: item.category,
    intervalKm: item.intervalKm,
    intervalMonths: item.intervalMonths,
    lastServiceKm: currentOdometer,
    lastServiceDate: referenceDate,
    estimatedCost: item.estimatedCost,
    isCustom: false,
  }));
}

export function createSmartPresetComponents(
  vehicleClass: VehicleClass,
  currentOdometer: number,
  lastOilKm: number,
  referenceDate: string
): MaintenanceComponent[] {
  const base = createPresetComponents(vehicleClass, currentOdometer, referenceDate);
  const safeLastOil = Math.min(currentOdometer, Math.max(0, lastOilKm));

  return base.map((comp) => {
    if (comp.name === "Oli Mesin") {
      return {
        ...comp,
        lastServiceKm: safeLastOil,
      };
    }

    if (currentOdometer <= 500) {
      return { ...comp, lastServiceKm: 0 };
    }

    // Realistic cycle estimate for other components based on current odometer
    const completedCycles = Math.floor(currentOdometer / comp.intervalKm);
    const estimatedLastKm =
      completedCycles > 0
        ? completedCycles * comp.intervalKm
        : Math.max(0, currentOdometer - Math.round(comp.intervalKm * 0.35));

    return {
      ...comp,
      lastServiceKm: Math.min(currentOdometer, estimatedLastKm),
    };
  });
}

export interface FuelPricePreset {
  name: string;
  pricePerLiter: number;
  ron: string;
}

export const FUEL_PRICE_PRESETS: FuelPricePreset[] = [
  { name: "Pertalite", pricePerLiter: 10000, ron: "RON 90" },
  { name: "Pertamax", pricePerLiter: 12100, ron: "RON 92" },
  { name: "Pertamax Turbo", pricePerLiter: 13550, ron: "RON 98" },
  { name: "Shell Super", pricePerLiter: 12930, ron: "RON 92" },
  { name: "BP 92", pricePerLiter: 12810, ron: "RON 92" },
];

export interface SymptomGuideItem {
  id: string;
  symptom: string;
  category: ComponentCategory | "Umum";
  possibleCauses: string[];
  recommendedAction: string;
  urgency: "Segera" | "Periksa" | "Normal";
}

export const SYMPTOM_GUIDES: SymptomGuideItem[] = [
  {
    id: "cvt-gredek",
    symptom: "Tarikan awal bergetar / gredek di motor matic",
    category: "CVT & Penggerak",
    possibleCauses: [
      "Mangkok kopling ganda (clutch housing) kotor oleh debu kampas",
      "Roller CVT sudah peyang atau aus tidak merata",
      "Kampas ganda mulai tipis atau mengeras",
    ],
    recommendedAction:
      "Lakukan servis & pembersihan ruang CVT, amplas halus kampas ganda, dan cek kondisi roller.",
    urgency: "Periksa",
  },
  {
    id: "rem-berdecit",
    symptom: "Rem berdecit atau tuas terasa dalam / kurang pakem",
    category: "Pengereman & Ban",
    possibleCauses: [
      "Kampas rem sudah tipis mendekati batas aus",
      "Debu/kotoran menempel pada piringan cakram atau tromol",
      "Minyak rem sudah tua dan mengandung uap air (masuk angin)",
    ],
    recommendedAction:
      "Periksa ketebalan kampas rem depan & belakang segera; kuras/ganti minyak rem DOT 3/4 bila warna sudah gelap.",
    urgency: "Segera",
  },
  {
    id: "starter-berat",
    symptom: "Starter elektrik lemah / klakson redup saat pagi hari",
    category: "Kelistrikan",
    possibleCauses: [
      "Tegangan aki MF turun di bawah 12,2V (usia pakai > 18 bulan)",
      "Terminal aki kotor atau kendor",
      "Busi kotor sehingga pembakaran awal membutuhkan putaran lebih lama",
    ],
    recommendedAction:
      "Cek voltase aki (ideal 12,5V–12,8V mesin mati). Bersihkan kepala aki dan pertimbangkan ganti aki MF baru.",
    urgency: "Periksa",
  },
  {
    id: "mesin-kasar",
    symptom: "Suara mesin kasar & tarikan terasa berat saat panas",
    category: "Mesin & Pelumas",
    possibleCauses: [
      "Oli mesin sudah encer atau volumenya menyusut karena lewat interval",
      "Filter udara tersumbat debu sehingga campuran udara-BBM terlalu kaya",
      "Busi aus menyebabkan pengapian tidak optimal",
    ],
    recommendedAction:
      "Segera ganti oli mesin dan periksa filter udara. Pastikan tidak menunda melebihi 2.500 km.",
    urgency: "Segera",
  },
  {
    id: "overheat",
    symptom: "Indikator suhu menyala atau kipas radiator terus berputar",
    category: "Pendingin & Mesin",
    possibleCauses: [
      "Air radiator (coolant) di tabung reservoir habis atau berkurang",
      "Sirip radiator tertutup lumpur/kotoran",
      "Thermostat atau tutup radiator melemah",
    ],
    recommendedAction:
      "Matikan mesin, tunggu dingin, lalu periksa level coolant di reservoir. Tambah atau kuras coolant tiap 15.000 km.",
    urgency: "Segera",
  },
  {
    id: "oleng-tikungan",
    symptom: "Motor terasa goyang / membuang saat menikung atau jalan basah",
    category: "Pengereman & Ban",
    possibleCauses: [
      "Tekanan angin ban kurang (depan < 28 psi, belakang < 32 psi)",
      "Alur ban sudah rata (botak) atau ban mengeras karena usia",
      "Bearing roda atau komstir mulai oblak",
    ],
    recommendedAction:
      "Cek tekanan angin ban minimal seminggu sekali dan periksa indikator keausan TWI pada ban.",
    urgency: "Segera",
  },
];
