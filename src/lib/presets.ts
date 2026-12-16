import type {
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
    label: "Matic Harian (Tanpa Radiator)",
    shortLabel: "Matic Harian",
    examples: "BeAT, Scoopy, Genio, Mio M3, Fazzio",
  },
  {
    id: "matic-liquid",
    label: "Matic / Maxi (Pakai Radiator)",
    shortLabel: "Matic Radiator",
    examples: "Vario 125/160, PCX, ADV, NMAX, Aerox, XMAX",
  },
  {
    id: "matic-europe",
    label: "Matic Eropa (Vespa / Piaggio)",
    shortLabel: "Matic Eropa",
    examples: "Vespa Sprint, Primavera, LX 125, GTS 150",
  },
  {
    id: "bebek",
    label: "Motor Bebek (Rantai)",
    shortLabel: "Bebek",
    examples: "Supra X 125, Revo X, Jupiter Z1, MX King",
  },
  {
    id: "sport-naked",
    label: "Motor Sport & Naked",
    shortLabel: "Sport & Naked",
    examples: "CB150R, CBR150R, R15, Vixion, XSR 155, W175",
  },
  {
    id: "trail-dual",
    label: "Motor Trail & Adventure",
    shortLabel: "Trail",
    examples: "CRF150L, KLX 150, WR155R, D-Tracker",
  },
  {
    id: "2-tak",
    label: "Motor 2-Tak (Oli Samping)",
    shortLabel: "2-Tak",
    examples: "Ninja 150 R/RR, RX-King, F1ZR, Satria 120R",
  },
  {
    id: "motor-listrik",
    label: "Motor Listrik (EV)",
    shortLabel: "Motor Listrik",
    examples: "Alva Cervo, Polytron Fox-R, Gesits, Honda EM1 e:",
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

export interface PresetOptions {
  hasLiquidCooling?: boolean;
  hasOilFilter?: boolean;
  isMidDriveEv?: boolean;
  isBeltOrChainEv?: boolean;
  deterministicIds?: boolean;
}

const MATIC_AIR_PRESETS: ComponentPresetItem[] = [
  // Pelumas & Cairan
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
    name: "Oli Gardan",
    category: "Mesin & Pelumas",
    intervalKm: 7500,
    intervalMonths: 6,
    estimatedCost: 25000,
  },
  // Sistem CVT
  {
    key: "servis-cvt",
    name: "Servis & Gemuk CVT",
    category: "CVT & Penggerak",
    intervalKm: 8000,
    intervalMonths: 8,
    estimatedCost: 60000,
  },
  // Bahan Bakar, Intake & Pengapian
  {
    key: "busi",
    name: "Busi",
    category: "Kelistrikan",
    intervalKm: 8000,
    intervalMonths: 8,
    estimatedCost: 30000,
  },
  {
    key: "throttle-injektor",
    name: "Throttle Body & Injektor",
    category: "Mesin & Pelumas",
    intervalKm: 12000,
    intervalMonths: 12,
    estimatedCost: 75000,
  },
  {
    key: "filter-udara",
    name: "Filter Udara",
    category: "Mesin & Pelumas",
    intervalKm: 14000,
    intervalMonths: 12,
    estimatedCost: 55000,
  },
  // Pengereman & Kaki-Kaki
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
  // Mesin Internal & Katup
  {
    key: "setel-klep",
    name: "Setel Kerenggangan Klep",
    category: "Mesin & Pelumas",
    intervalKm: 16000,
    intervalMonths: 16,
    estimatedCost: 65000,
  },
  {
    key: "roller-cvt",
    name: "Roller CVT",
    category: "CVT & Penggerak",
    intervalKm: 16000,
    intervalMonths: 16,
    estimatedCost: 75000,
  },
  {
    key: "piece-slide",
    name: "Piece Slide / Slider Roller",
    category: "CVT & Penggerak",
    intervalKm: 16000,
    intervalMonths: 16,
    estimatedCost: 25000,
  },
  {
    key: "ban-belakang",
    name: "Ban Belakang",
    category: "Pengereman & Ban",
    intervalKm: 18000,
    intervalMonths: 20,
    estimatedCost: 245000,
  },
  {
    key: "ban-depan",
    name: "Ban Depan",
    category: "Pengereman & Ban",
    intervalKm: 20000,
    intervalMonths: 24,
    estimatedCost: 215000,
  },
  {
    key: "pentil-ban",
    name: "Pentil Tubeless / Ban Dalam",
    category: "Pengereman & Ban",
    intervalKm: 20000,
    intervalMonths: 24,
    estimatedCost: 25000,
  },
  {
    key: "aki-mf",
    name: "Aki MF 12V",
    category: "Kelistrikan",
    intervalKm: 20000,
    intervalMonths: 20,
    estimatedCost: 230000,
  },
  {
    key: "oli-sokbreker",
    name: "Oli Sokbreker Depan",
    category: "Pengereman & Ban",
    intervalKm: 20000,
    intervalMonths: 24,
    estimatedCost: 85000,
  },
  {
    key: "seal-sokbreker",
    name: "Seal Oli & Debu Sokbreker",
    category: "Pengereman & Ban",
    intervalKm: 24000,
    intervalMonths: 24,
    estimatedCost: 95000,
  },
  {
    key: "vbelt",
    name: "V-Belt",
    category: "CVT & Penggerak",
    intervalKm: 24000,
    intervalMonths: 24,
    estimatedCost: 145000,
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
    key: "filter-bensin",
    name: "Filter Bensin",
    category: "Mesin & Pelumas",
    intervalKm: 24000,
    intervalMonths: 24,
    estimatedCost: 55000,
  },
  {
    key: "paking-tutup-klep",
    name: "Paking / O-Ring Tutup Klep",
    category: "Mesin & Pelumas",
    intervalKm: 24000,
    intervalMonths: 24,
    estimatedCost: 45000,
  },
  {
    key: "komstir",
    name: "Komstir",
    category: "Pengereman & Ban",
    intervalKm: 25000,
    intervalMonths: 24,
    estimatedCost: 145000,
  },
  {
    key: "bearing-roda",
    name: "Bearing Roda Depan & Belakang",
    category: "Pengereman & Ban",
    intervalKm: 25000,
    intervalMonths: 24,
    estimatedCost: 95000,
  },
  {
    key: "kampas-ganda",
    name: "Kampas Ganda & Per Sentrifugal",
    category: "CVT & Penggerak",
    intervalKm: 28000,
    intervalMonths: 28,
    estimatedCost: 195000,
  },
  {
    key: "mangkok-ganda",
    name: "Mangkok Kampas Ganda",
    category: "CVT & Penggerak",
    intervalKm: 32000,
    intervalMonths: 32,
    estimatedCost: 165000,
  },
  {
    key: "per-cvt-seal-puli",
    name: "Per CVT & Seal Puli",
    category: "CVT & Penggerak",
    intervalKm: 30000,
    intervalMonths: 30,
    estimatedCost: 110000,
  },
  {
    key: "bushing-mounting",
    name: "Bushing Engine Mounting / Link",
    category: "Pengereman & Ban",
    intervalKm: 30000,
    intervalMonths: 30,
    estimatedCost: 120000,
  },
  {
    key: "kabel-kontrol",
    name: "Kabel Gas / Rem",
    category: "Kelistrikan",
    intervalKm: 28000,
    intervalMonths: 30,
    estimatedCost: 75000,
  },
  {
    key: "cop-busi-koil",
    name: "Cop Busi & Koil Pengapian",
    category: "Kelistrikan",
    intervalKm: 30000,
    intervalMonths: 36,
    estimatedCost: 140000,
  },
  {
    key: "kiprok-spul",
    name: "Inspeksi Kiprok & Spul",
    category: "Kelistrikan",
    intervalKm: 30000,
    intervalMonths: 36,
    estimatedCost: 50000,
  },
  {
    key: "piringan-cakram",
    name: "Piringan Cakram",
    category: "Pengereman & Ban",
    intervalKm: 36000,
    intervalMonths: 36,
    estimatedCost: 185000,
  },
  {
    key: "seal-kaliper-master",
    name: "Seal Kaliper & Master Rem",
    category: "Pengereman & Ban",
    intervalKm: 36000,
    intervalMonths: 36,
    estimatedCost: 95000,
  },
  {
    key: "rantai-keteng",
    name: "Rantai Keteng & Tensioner",
    category: "Mesin & Pelumas",
    intervalKm: 36000,
    intervalMonths: 36,
    estimatedCost: 220000,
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

const OIL_FILTER_ITEM: ComponentPresetItem = {
  key: "filter-oli",
  name: "Filter Oli Mesin",
  category: "Mesin & Pelumas",
  intervalKm: 8000,
  intervalMonths: 8,
  estimatedCost: 45000,
};

function buildMaticEuropePresets(options?: PresetOptions): ComponentPresetItem[] {
  const list = MATIC_AIR_PRESETS.map((item) => {
    if (item.key === "oli-mesin") {
      return { ...item, intervalKm: 4000, intervalMonths: 4, estimatedCost: 145000 };
    }
    if (item.key === "oli-gardan") {
      return {
        ...item,
        name: "Oli Hub / Gardan",
        intervalKm: 8000,
        intervalMonths: 8,
        estimatedCost: 45000,
      };
    }
    if (item.key === "roller-cvt") {
      return {
        ...item,
        intervalKm: 12000,
        intervalMonths: 12,
        estimatedCost: 135000,
      };
    }
    if (item.key === "vbelt") {
      return {
        ...item,
        name: "V-Belt",
        intervalKm: 20000,
        intervalMonths: 24,
        estimatedCost: 420000,
      };
    }
    return item;
  });

  list.splice(1, 0, {
    ...OIL_FILTER_ITEM,
    intervalKm: 4000,
    intervalMonths: 4,
    estimatedCost: 95000,
  });

  if (options?.hasLiquidCooling) {
    list.push(COOLANT_ITEM);
  }
  return list;
}

function buildManualFourStrokePresets(
  category: "bebek" | "sport-naked" | "trail-dual",
  options?: PresetOptions
): ComponentPresetItem[] {
  const isTrail = category === "trail-dual";
  const isSport = category === "sport-naked" || isTrail;

  const items: ComponentPresetItem[] = [
    {
      key: "oli-mesin",
      name: "Oli Mesin",
      category: "Mesin & Pelumas",
      intervalKm: 2500,
      intervalMonths: 2,
      estimatedCost: isSport ? 90000 : 65000,
    },
    {
      key: "busi",
      name: "Busi",
      category: "Kelistrikan",
      intervalKm: 8000,
      intervalMonths: 8,
      estimatedCost: isSport ? 45000 : 30000,
    },
    {
      key: "throttle-injektor",
      name: "Throttle Body & Injektor",
      category: "Mesin & Pelumas",
      intervalKm: 12000,
      intervalMonths: 12,
      estimatedCost: 75000,
    },
    {
      key: "filter-udara",
      name: "Filter Udara",
      category: "Mesin & Pelumas",
      intervalKm: isTrail ? 8000 : 14000,
      intervalMonths: isTrail ? 8 : 12,
      estimatedCost: isTrail ? 85000 : 55000,
    },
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
      key: "setel-klep",
      name: "Setel Kerenggangan Klep",
      category: "Mesin & Pelumas",
      intervalKm: 16000,
      intervalMonths: 16,
      estimatedCost: 75000,
    },
    {
      key: "rantai-gir",
      name: "Rantai & Gir Set",
      category: "CVT & Penggerak",
      intervalKm: isTrail ? 14000 : 18000,
      intervalMonths: isTrail ? 14 : 18,
      estimatedCost: isTrail ? 260000 : 195000,
    },
    {
      key: "karet-tromol",
      name: "Karet Tromol / Damper Gir",
      category: "CVT & Penggerak",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 45000,
    },
    {
      key: "oli-sokbreker",
      name: "Oli Sokbreker Depan",
      category: "Pengereman & Ban",
      intervalKm: isTrail ? 15000 : 20000,
      intervalMonths: isTrail ? 18 : 24,
      estimatedCost: isTrail ? 130000 : 95000,
    },
    {
      key: "seal-sokbreker",
      name: "Seal Oli & Debu Sokbreker",
      category: "Pengereman & Ban",
      intervalKm: isTrail ? 18000 : 24000,
      intervalMonths: 24,
      estimatedCost: 110000,
    },
    {
      key: "ban-belakang",
      name: "Ban Belakang",
      category: "Pengereman & Ban",
      intervalKm: 18000,
      intervalMonths: 20,
      estimatedCost: isSport ? 380000 : 240000,
    },
    {
      key: "ban-depan",
      name: "Ban Depan",
      category: "Pengereman & Ban",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: isSport ? 320000 : 210000,
    },
    {
      key: "pentil-ban",
      name: "Pentil Tubeless / Ban Dalam",
      category: "Pengereman & Ban",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 30000,
    },
    {
      key: "aki-mf",
      name: "Aki MF 12V",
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
      key: "filter-bensin",
      name: "Filter Bensin",
      category: "Mesin & Pelumas",
      intervalKm: 24000,
      intervalMonths: 24,
      estimatedCost: 60000,
    },
    {
      key: "paking-tutup-klep",
      name: "Paking / O-Ring Tutup Klep",
      category: "Mesin & Pelumas",
      intervalKm: 24000,
      intervalMonths: 24,
      estimatedCost: 55000,
    },
    {
      key: "komstir",
      name: "Komstir",
      category: "Pengereman & Ban",
      intervalKm: 25000,
      intervalMonths: 24,
      estimatedCost: 155000,
    },
    {
      key: "bearing-roda",
      name: "Bearing Roda Depan & Belakang",
      category: "Pengereman & Ban",
      intervalKm: 25000,
      intervalMonths: 24,
      estimatedCost: 105000,
    },
    {
      key: "bushing-mounting",
      name: "Bushing Engine Mounting / Link",
      category: "Pengereman & Ban",
      intervalKm: isTrail ? 20000 : 30000,
      intervalMonths: 30,
      estimatedCost: 135000,
    },
    {
      key: "kampas-kopling",
      name: "Kampas Kopling & Per Kopling",
      category: "CVT & Penggerak",
      intervalKm: 28000,
      intervalMonths: 28,
      estimatedCost: 250000,
    },
    {
      key: "kabel-kontrol",
      name: "Kabel Gas / Kopling / Rem",
      category: "Kelistrikan",
      intervalKm: 24000,
      intervalMonths: 24,
      estimatedCost: 85000,
    },
    {
      key: "cop-busi-koil",
      name: "Cop Busi & Koil Pengapian",
      category: "Kelistrikan",
      intervalKm: 30000,
      intervalMonths: 36,
      estimatedCost: 155000,
    },
    {
      key: "kiprok-spul",
      name: "Inspeksi Kiprok & Spul",
      category: "Kelistrikan",
      intervalKm: 30000,
      intervalMonths: 36,
      estimatedCost: 50000,
    },
    {
      key: "piringan-cakram",
      name: "Piringan Cakram",
      category: "Pengereman & Ban",
      intervalKm: 36000,
      intervalMonths: 36,
      estimatedCost: 210000,
    },
    {
      key: "seal-kaliper-master",
      name: "Seal Kaliper & Master Rem",
      category: "Pengereman & Ban",
      intervalKm: 36000,
      intervalMonths: 36,
      estimatedCost: 105000,
    },
    {
      key: "rantai-keteng",
      name: "Rantai Keteng & Tensioner",
      category: "Mesin & Pelumas",
      intervalKm: 36000,
      intervalMonths: 36,
      estimatedCost: 230000,
    },
  ];

  if (options?.hasOilFilter || isSport) {
    items.splice(1, 0, OIL_FILTER_ITEM);
  }
  if (options?.hasLiquidCooling) {
    items.splice(3, 0, COOLANT_ITEM);
  }

  return items;
}

function buildTwoStrokePresets(options?: PresetOptions): ComponentPresetItem[] {
  const items: ComponentPresetItem[] = [
    {
      key: "oli-samping",
      name: "Oli Samping 2T",
      category: "Mesin & Pelumas",
      intervalKm: 900,
      intervalMonths: 1,
      estimatedCost: 55000,
    },
    {
      key: "oli-transmisi-2t",
      name: "Oli Transmisi / Kopling 2T",
      category: "Mesin & Pelumas",
      intervalKm: 6000,
      intervalMonths: 6,
      estimatedCost: 75000,
    },
    {
      key: "busi-2t",
      name: "Busi 2T",
      category: "Kelistrikan",
      intervalKm: 6000,
      intervalMonths: 6,
      estimatedCost: 35000,
    },
    {
      key: "filter-udara-busa",
      name: "Filter Udara Busa",
      category: "Mesin & Pelumas",
      intervalKm: 8000,
      intervalMonths: 8,
      estimatedCost: 45000,
    },
    {
      key: "karburator-2t",
      name: "Pembersihan Karburator",
      category: "Mesin & Pelumas",
      intervalKm: 8000,
      intervalMonths: 8,
      estimatedCost: 65000,
    },
    {
      key: "katup-knalpot-2t",
      name: "Kerak Knalpot & Super KIPS/YPVS",
      category: "Mesin & Pelumas",
      intervalKm: 10000,
      intervalMonths: 12,
      estimatedCost: 125000,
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
      intervalKm: 16000,
      intervalMonths: 16,
      estimatedCost: 210000,
    },
    {
      key: "karet-tromol",
      name: "Karet Tromol / Damper Gir",
      category: "CVT & Penggerak",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 45000,
    },
    {
      key: "kampas-kopling",
      name: "Kampas Kopling & Per Kopling",
      category: "CVT & Penggerak",
      intervalKm: 24000,
      intervalMonths: 24,
      estimatedCost: 230000,
    },
    {
      key: "oli-sokbreker",
      name: "Oli Sokbreker Depan",
      category: "Pengereman & Ban",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 90000,
    },
    {
      key: "seal-sokbreker",
      name: "Seal Oli & Debu Sokbreker",
      category: "Pengereman & Ban",
      intervalKm: 24000,
      intervalMonths: 24,
      estimatedCost: 100000,
    },
    {
      key: "ban-belakang",
      name: "Ban Belakang",
      category: "Pengereman & Ban",
      intervalKm: 18000,
      intervalMonths: 20,
      estimatedCost: 290000,
    },
    {
      key: "ban-depan",
      name: "Ban Depan",
      category: "Pengereman & Ban",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 250000,
    },
    {
      key: "pentil-ban",
      name: "Pentil Tubeless / Ban Dalam",
      category: "Pengereman & Ban",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 30000,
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
      key: "komstir",
      name: "Komstir",
      category: "Pengereman & Ban",
      intervalKm: 25000,
      intervalMonths: 24,
      estimatedCost: 150000,
    },
    {
      key: "bearing-roda",
      name: "Bearing Roda Depan & Belakang",
      category: "Pengereman & Ban",
      intervalKm: 25000,
      intervalMonths: 24,
      estimatedCost: 95000,
    },
    {
      key: "bushing-mounting",
      name: "Bushing Swingarm / Mounting",
      category: "Pengereman & Ban",
      intervalKm: 28000,
      intervalMonths: 30,
      estimatedCost: 110000,
    },
    {
      key: "aki-12v",
      name: "Aki MF 12V",
      category: "Kelistrikan",
      intervalKm: 20000,
      intervalMonths: 20,
      estimatedCost: 210000,
    },
    {
      key: "kabel-kontrol",
      name: "Kabel Gas / Kopling / Rem",
      category: "Kelistrikan",
      intervalKm: 22000,
      intervalMonths: 24,
      estimatedCost: 85000,
    },
    {
      key: "cop-busi-koil",
      name: "Cop Busi & Koil Pengapian",
      category: "Kelistrikan",
      intervalKm: 28000,
      intervalMonths: 30,
      estimatedCost: 145000,
    },
    {
      key: "kiprok-spul",
      name: "Inspeksi Kiprok & Spul",
      category: "Kelistrikan",
      intervalKm: 30000,
      intervalMonths: 36,
      estimatedCost: 50000,
    },
    {
      key: "piringan-cakram",
      name: "Piringan Cakram",
      category: "Pengereman & Ban",
      intervalKm: 36000,
      intervalMonths: 36,
      estimatedCost: 195000,
    },
    {
      key: "seal-kaliper-master",
      name: "Seal Kaliper & Master Rem",
      category: "Pengereman & Ban",
      intervalKm: 36000,
      intervalMonths: 36,
      estimatedCost: 95000,
    },
  ];

  if (options?.hasLiquidCooling) {
    items.splice(3, 0, COOLANT_ITEM);
  }
  return items;
}

function buildElectricVehiclePresets(
  options?: PresetOptions
): ComponentPresetItem[] {
  const items: ComponentPresetItem[] = [
    {
      key: "bms-baterai",
      name: "Inspeksi Baterai Lithium & BMS",
      category: "Kelistrikan",
      intervalKm: 10000,
      intervalMonths: 12,
      estimatedCost: 75000,
    },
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
      key: "ban-belakang",
      name: "Ban Belakang",
      category: "Pengereman & Ban",
      intervalKm: 18000,
      intervalMonths: 20,
      estimatedCost: 270000,
    },
    {
      key: "ban-depan",
      name: "Ban Depan",
      category: "Pengereman & Ban",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 230000,
    },
    {
      key: "pentil-ban",
      name: "Pentil Tubeless",
      category: "Pengereman & Ban",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 25000,
    },
    {
      key: "oli-sokbreker",
      name: "Oli Sokbreker Depan",
      category: "Pengereman & Ban",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 90000,
    },
    {
      key: "seal-sokbreker",
      name: "Seal Oli & Debu Sokbreker",
      category: "Pengereman & Ban",
      intervalKm: 24000,
      intervalMonths: 24,
      estimatedCost: 100000,
    },
    {
      key: "minyak-rem",
      name: "Minyak Rem DOT 4",
      category: "Pengereman & Ban",
      intervalKm: 24000,
      intervalMonths: 24,
      estimatedCost: 40000,
    },
    {
      key: "komstir",
      name: "Komstir",
      category: "Pengereman & Ban",
      intervalKm: 25000,
      intervalMonths: 24,
      estimatedCost: 150000,
    },
    {
      key: "bearing-roda",
      name: "Bearing Roda Depan & Belakang",
      category: "Pengereman & Ban",
      intervalKm: 25000,
      intervalMonths: 24,
      estimatedCost: 95000,
    },
    {
      key: "bushing-mounting",
      name: "Bushing Arm / Mounting EV",
      category: "Pengereman & Ban",
      intervalKm: 30000,
      intervalMonths: 30,
      estimatedCost: 120000,
    },
    {
      key: "kabel-kontrol",
      name: "Kabel Rem & Sensor Throttle",
      category: "Kelistrikan",
      intervalKm: 28000,
      intervalMonths: 30,
      estimatedCost: 85000,
    },
    {
      key: "piringan-cakram",
      name: "Piringan Cakram",
      category: "Pengereman & Ban",
      intervalKm: 36000,
      intervalMonths: 36,
      estimatedCost: 195000,
    },
    {
      key: "seal-kaliper-master",
      name: "Seal Kaliper & Master Rem",
      category: "Pengereman & Ban",
      intervalKm: 36000,
      intervalMonths: 36,
      estimatedCost: 95000,
    },
  ];

  if (options?.isMidDriveEv !== false) {
    items.splice(1, 0, {
      key: "oli-reducer-ev",
      name: "Oli Reducer / Gardan EV",
      category: "Mesin & Pelumas",
      intervalKm: 10000,
      intervalMonths: 12,
      estimatedCost: 45000,
    });
  }

  if (options?.isBeltOrChainEv !== false) {
    items.splice(2, 0, {
      key: "penggerak-ev",
      name: "V-Belt / Rantai Penggerak EV",
      category: "CVT & Penggerak",
      intervalKm: 20000,
      intervalMonths: 24,
      estimatedCost: 280000,
    });
  }

  return items;
}

export function createPresetComponents(
  vehicleClass: VehicleClass,
  currentOdometer: number,
  referenceDate: string,
  options?: PresetOptions
): MaintenanceComponent[] {
  let base: ComponentPresetItem[];

  switch (vehicleClass) {
    case "matic-air":
      base = MATIC_AIR_PRESETS;
      break;
    case "matic-liquid":
      base = [...MATIC_AIR_PRESETS];
      base.splice(2, 0, COOLANT_ITEM);
      if (options?.hasOilFilter) {
        base.splice(1, 0, OIL_FILTER_ITEM);
      }
      break;
    case "matic-europe":
      base = buildMaticEuropePresets(options);
      break;
    case "bebek":
      base = buildManualFourStrokePresets("bebek", options);
      break;
    case "sport-naked":
    case "sport-liquid":
      base = buildManualFourStrokePresets("sport-naked", {
        hasLiquidCooling:
          vehicleClass === "sport-liquid"
            ? true
            : options?.hasLiquidCooling ?? true,
        hasOilFilter: options?.hasOilFilter ?? true,
      });
      break;
    case "trail-dual":
      base = buildManualFourStrokePresets("trail-dual", options);
      break;
    case "2-tak":
      base = buildTwoStrokePresets(options);
      break;
    case "motor-listrik":
      base = buildElectricVehiclePresets(options);
      break;
  }

  return base.map((item, idx) => ({
    id: options?.deterministicIds
      ? `${item.key}-${idx + 1}`
      : `${item.key}-${Math.random().toString(36).slice(2, 7)}`,
    name: item.name,
    category: item.category,
    intervalKm: item.intervalKm,
    intervalMonths: item.intervalMonths,
    defaultIntervalKm: item.intervalKm,
    defaultIntervalMonths: item.intervalMonths,
    lastServiceKm: currentOdometer,
    lastServiceDate: referenceDate,
    hasServiceHistory: true,
    estimatedCost: item.estimatedCost,
    isCustom: false,
  }));
}

export interface QuickSetupOverride {
  mode: "now" | "km" | "unknown";
  lastKm?: number;
  lastDate?: string;
}

export function createSmartPresetComponents(
  vehicleClass: VehicleClass,
  currentOdometer: number,
  lastOilKm: number | null,
  referenceDate: string,
  options?: PresetOptions,
  quickOverrides?: Record<string, QuickSetupOverride>
): MaintenanceComponent[] {
  const base = createPresetComponents(
    vehicleClass,
    currentOdometer,
    referenceDate,
    options
  );
  const safeLastOil =
    lastOilKm !== null
      ? Math.min(currentOdometer, Math.max(0, lastOilKm))
      : null;

  return base.map((comp) => {
    const override = quickOverrides?.[comp.name];
    if (override) {
      if (override.mode === "now") {
        return {
          ...comp,
          hasServiceHistory: true,
          lastServiceKm: currentOdometer,
          lastServiceDate: referenceDate,
        };
      }
      if (override.mode === "km") {
        const clampedKm = Math.min(
          currentOdometer,
          Math.max(0, Math.round(override.lastKm ?? currentOdometer))
        );
        return {
          ...comp,
          hasServiceHistory: true,
          lastServiceKm: clampedKm,
          lastServiceDate: override.lastDate?.trim() || "",
        };
      }
      return {
        ...comp,
        hasServiceHistory: false,
        lastServiceKm: 0,
        lastServiceDate: "",
      };
    }

    if (
      !quickOverrides &&
      safeLastOil !== null &&
      (comp.name === "Oli Mesin" ||
        comp.name === "Oli Samping 2T" ||
        comp.name === "Oli Reducer / Gardan EV")
    ) {
      return {
        ...comp,
        hasServiceHistory: true,
        lastServiceKm: safeLastOil,
        lastServiceDate: referenceDate,
      };
    }

    if (currentOdometer <= 500) {
      return {
        ...comp,
        hasServiceHistory: true,
        lastServiceKm: 0,
        lastServiceDate: referenceDate,
      };
    }

    return {
      ...comp,
      hasServiceHistory: false,
      lastServiceKm: 0,
      lastServiceDate: "",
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
      "Mangkok kopling ganda kotor oleh debu kampas",
      "Roller CVT peyang atau aus tidak merata",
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
      "Debu/kotoran menempel pada cakram atau tromol",
      "Minyak rem tua mengandung uap air",
    ],
    recommendedAction:
      "Periksa ketebalan kampas rem depan & belakang segera; kuras minyak rem DOT 3/4 bila sudah gelap.",
    urgency: "Segera",
  },
  {
    id: "starter-berat",
    symptom: "Starter elektrik lemah / klakson redup saat pagi hari",
    category: "Kelistrikan",
    possibleCauses: [
      "Tegangan aki MF turun di bawah 12,2V",
      "Terminal aki kotor atau kendor",
      "Busi kotor sehingga pengapian awal lemah",
    ],
    recommendedAction:
      "Cek voltase aki (ideal 12,5V–12,8V). Bersihkan kepala aki dan pertimbangkan ganti aki MF baru.",
    urgency: "Periksa",
  },
  {
    id: "mesin-kasar",
    symptom: "Suara mesin kasar & tarikan terasa berat saat panas",
    category: "Mesin & Pelumas",
    possibleCauses: [
      "Oli mesin sudah encer atau volumenya menyusut",
      "Filter udara tersumbat debu",
      "Busi aus menyebabkan pembakaran tidak optimal",
    ],
    recommendedAction:
      "Segera ganti oli mesin dan periksa filter udara.",
    urgency: "Segera",
  },
  {
    id: "overheat",
    symptom: "Indikator suhu menyala atau kipas radiator terus berputar",
    category: "Pendingin & Mesin",
    possibleCauses: [
      "Air radiator (coolant) di tangki reservoir berkurang",
      "Sirip radiator tertutup lumpur/kotoran",
      "Thermostat atau tutup radiator melemah",
    ],
    recommendedAction:
      "Matikan mesin, tunggu dingin, lalu periksa level coolant di reservoir.",
    urgency: "Segera",
  },
];
