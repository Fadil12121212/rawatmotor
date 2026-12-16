import { BIKE_MODELS } from "@/lib/bikeModels";
import type { Vehicle } from "@/types/rawatmotor";

export interface OilTierRecommendation {
  tier: string;
  products: string[];
  note: string;
}

export interface OilRecommendationResult {
  title: string;
  sae: string;
  jaso: string;
  apiMin: string;
  capacity: string;
  isElectric: boolean;
  tiers: {
    oem: OilTierRecommendation;
    dailySemiSynth: OilTierRecommendation;
    fullSynthEster: OilTierRecommendation;
  };
}

export function getOilRecommendationForVehicle(
  vehicle: Vehicle
): OilRecommendationResult {
  const model = vehicle.modelId
    ? BIKE_MODELS.find((m) => m.id === vehicle.modelId)
    : undefined;
  const lowerName = `${model?.brand ?? ""} ${vehicle.name}`.toLowerCase();
  const vc = vehicle.vehicleClass;

  // 1. Motor Listrik / EV -> Oli Reducer / Gardan (jika mid-drive)
  if (vc === "motor-listrik") {
    const cap =
      vehicle.specs?.gearOilVolume && vehicle.specs.gearOilVolume !== "-"
        ? vehicle.specs.gearOilVolume
        : "120–150 ml (Mid-Drive)";
    return {
      title: "Oli Reducer / Gardan EV",
      sae: "SAE 80W-90 / 75W-90",
      jaso: "API GL-4 / GL-5 (Gear)",
      apiMin: "GL-4",
      capacity: cap,
      isElectric: true,
      tiers: {
        oem: {
          tier: "Standar OEM Pabrikan",
          products: ["Alva / Gesits OEM Gear Oil", "AHM / Yamalube Gear Oil"],
          note: "Motor EV hub-drive tanpa gearbox tidak memerlukan oli mesin/reducer.",
        },
        dailySemiSynth: {
          tier: "Harian Semi-Sintetis",
          products: ["Pertamina Rored EPA 80W-90", "Shell Spirax S2 A"],
          note: "Melindungi gigi reduksi dari torsi instan motor listrik.",
        },
        fullSynthEster: {
          tier: "Full Sintetis",
          products: ["Motul Gear 300 75W-90", "Motul Scooter Gear Plus"],
          note: "Tahan suhu tinggi dan meminimalkan dengungan gearbox.",
        },
      },
    };
  }

  // 2. Motor 2-Tak -> Oli Samping 2T (Juga sebutkan oli transmisi)
  if (vc === "2-tak") {
    const isKaw = lowerName.includes("kawasaki") || lowerName.includes("ninja");
    const isYam = lowerName.includes("yamaha") || lowerName.includes("rx") || lowerName.includes("f1zr");
    return {
      title: "Oli Samping 2-Tak (2T)",
      sae: "2-Stroke Pre-Diluted",
      jaso: "JASO FC / FD (Low Smoke)",
      apiMin: "API TC / ISO-L-EGD",
      capacity: "Tangki OLS 1,0–1,2 L (Transmisi 4T 10W-40 JASO MA2)",
      isElectric: false,
      tiers: {
        oem: {
          tier: "Standar OEM Pabrikan",
          products: isKaw
            ? ["Kawasaki 2T Semi-Sintetis", "Idemitsu 2T"]
            : isYam
            ? ["Yamalube 2T"]
            : ["Idemitsu 2T", "SGP 2T"],
          note: "Aman untuk pompa oli samping (OLS) dan minim kerak Super KIPS / YPVS.",
        },
        dailySemiSynth: {
          tier: "Harian Semi-Sintetis",
          products: ["Evalube 2T Pro", "Castrol Activ 2T", "Pertamina Mesran 2T"],
          note: "Ekonomis untuk pemakaian harian dengan asap terkendali.",
        },
        fullSynthEster: {
          tier: "Full Sintetis / Ester",
          products: ["Motul 510 2T", "Motul 710 2T", "IPONE R2000 RS"],
          note: "Wajib untuk RPM tinggi/touring 2-tak agar dinding silinder anti-macet.",
        },
      },
    };
  }

  // 3. Matic Eropa (Vespa / Piaggio)
  if (vc === "matic-europe") {
    const cap = vehicle.specs?.engineOilVolume || "1,2–1,3 L";
    const is40 = vehicle.specs?.oilSpec?.includes("5W-40") || true;
    return {
      title: "Oli Mesin Matic Eropa (4-Tak)",
      sae: is40 ? "5W-40 / 10W-40" : "10W-40",
      jaso: "JASO MB / ACEA A3/B4",
      apiMin: "API SN / SL",
      capacity: cap,
      isElectric: false,
      tiers: {
        oem: {
          tier: "Standar OEM Pabrikan",
          products: ["Eni i-Ride Scooter 5W-40", "Piaggio Original Oil"],
          note: "Formulasi khusus mesin i-get berpendingin udara/cairan Eropa.",
        },
        dailySemiSynth: {
          tier: "Harian Semi-Sintetis",
          products: ["Shell Advance AX7 Scooter 10W-40", "Castrol Power1 Scooter"],
          note: "Cocok untuk stop-and-go macet perkotaan.",
        },
        fullSynthEster: {
          tier: "Full Sintetis / Ester",
          products: [
            "Motul Scooter Power LE 5W-40",
            "Liqui Moly Motorbike Scooter 5W-40",
            "IPONE Scoot 4",
          ],
          note: "Stabil pada suhu mesin tinggi dengan interval hingga 4.000 km.",
        },
      },
    };
  }

  // 4. Matic Jepang (Air-Cooled & Liquid-Cooled) -> JASO MB
  if (vc === "matic-air" || vc === "matic-liquid") {
    const isHonda =
      lowerName.includes("honda") ||
      lowerName.includes("beat") ||
      lowerName.includes("vario") ||
      lowerName.includes("pcx") ||
      lowerName.includes("adv") ||
      lowerName.includes("scoopy") ||
      lowerName.includes("stylo") ||
      lowerName.includes("genio");
    const isYamaha =
      lowerName.includes("yamaha") ||
      lowerName.includes("nmax") ||
      lowerName.includes("aerox") ||
      lowerName.includes("lexi") ||
      lowerName.includes("xmax") ||
      lowerName.includes("fazzio") ||
      lowerName.includes("filano") ||
      lowerName.includes("mio");

    const sae = vehicle.specs?.oilSpec?.includes("10W-30")
      ? "10W-30"
      : vehicle.specs?.oilSpec?.includes("10W-40")
      ? "10W-40"
      : isHonda
      ? "10W-30"
      : "10W-40";
    const cap = vehicle.specs?.engineOilVolume || "0,8 L";

    const oemProducts = isHonda
      ? ["AHM Oil MPX 2 10W-30", "AHM Oil SPX 2 10W-30 Full Sintetis"]
      : isYamaha
      ? [
          "Yamalube Matic / Power Matic 10W-40",
          "Yamalube Super Matic / Turbo Matic 10W-40",
        ]
      : ["Ecstar Matic 10W-40", "AHM Oil MPX 2 / Yamalube Matic"];

    return {
      title: "Oli Mesin Matic (Kopling Kering)",
      sae,
      jaso: "JASO MB (Wajib Matic)",
      apiMin: "API SL / SN",
      capacity: cap,
      isElectric: false,
      tiers: {
        oem: {
          tier: "Standar OEM Pabrikan",
          products: oemProducts,
          note: "Aditif friction modifier rendah gesekan khusus kopling kering CVT.",
        },
        dailySemiSynth: {
          tier: "Harian Semi-Sintetis",
          products: [
            `Federal Matic ${sae === "10W-30" ? "30" : "40"}`,
            `Shell Advance AX7 Scooter ${sae}`,
            "Pertamina Enduro Matic G / V",
            "TOP 1 Action Matic",
          ],
          note: "Pilihan paling populer untuk komuter harian di iklim tropis.",
        },
        fullSynthEster: {
          tier: "Full Sintetis / Ester",
          products: [
            "X-TEN Double Ester Matic",
            `Motul Scooter LE / Power ${sae}`,
            "Shell Advance Ultra Scooter",
            "IPONE Scoot City",
          ],
          note: "Lebih tahan penguapan untuk perjalanan jauh & mesin eSP+ / VVA.",
        },
      },
    };
  }

  // 5. Bebek, Sport, Naked & Trail (4-Tak Kopling Basah) -> JASO MA / MA2
  const isHonda =
    lowerName.includes("honda") ||
    lowerName.includes("cbr") ||
    lowerName.includes("cb150") ||
    lowerName.includes("supra") ||
    lowerName.includes("sonic") ||
    lowerName.includes("crf") ||
    lowerName.includes("revo");
  const isYamaha =
    lowerName.includes("yamaha") ||
    lowerName.includes("r15") ||
    lowerName.includes("r25") ||
    lowerName.includes("vixion") ||
    lowerName.includes("mt-") ||
    lowerName.includes("xsr") ||
    lowerName.includes("wr155") ||
    lowerName.includes("mx king") ||
    lowerName.includes("jupiter");
  const isSuzuki =
    lowerName.includes("suzuki") ||
    lowerName.includes("satria") ||
    lowerName.includes("gsx");
  const isKawasaki =
    lowerName.includes("kawasaki") ||
    lowerName.includes("ninja") ||
    lowerName.includes("klx") ||
    lowerName.includes("w175");
  const isRoyalEnfield = lowerName.includes("royal enfield");

  const sae = vehicle.specs?.oilSpec?.includes("15W-50")
    ? "15W-50"
    : vehicle.specs?.oilSpec?.includes("10W-30")
    ? "10W-30"
    : isHonda && vc === "bebek"
    ? "10W-30"
    : "10W-40";
  const cap = vehicle.specs?.engineOilVolume || "1,0 L";

  const oemProducts = isHonda
    ? ["AHM Oil MPX 1 10W-30", "AHM Oil SPX 1 10W-30 Full Sintetis"]
    : isYamaha
    ? ["Yamalube Sport 10W-40", "Yamalube Super Sport 10W-40"]
    : isSuzuki
    ? ["Ecstar R7000 10W-40", "Ecstar R9000 10W-40 Full Sintetis"]
    : isKawasaki
    ? ["Kawasaki Genuine Oil 10W-40", "Kawasaki Ultimate 10W-40"]
    : isRoyalEnfield
    ? ["Royal Enfield Liquid Gun 15W-50"]
    : ["AHM SPX 1 / Yamalube Super Sport / Ecstar R7000"];

  return {
    title: "Oli Mesin 4-Tak (Kopling Basah)",
    sae,
    jaso: "JASO MA2 (Anti-Selip Kopling)",
    apiMin: "API SL / SN / SP",
    capacity: cap,
    isElectric: false,
    tiers: {
      oem: {
        tier: "Standar OEM Pabrikan",
        products: oemProducts,
        note: "Diformulasikan untuk kopling basah agar perpindahan gigi presisi & anti-selip.",
      },
      dailySemiSynth: {
        tier: "Harian Semi-Sintetis",
        products: [
          "Shell Advance AX7 10W-40",
          "Pertamina Enduro 4T Racing 10W-40",
          "Federal Racing 10W-40",
          "TOP 1 MC Sport 10W-40",
        ],
        note: "Tahan gesekan tinggi untuk lalu lintas macet dan touring ringan.",
      },
      fullSynthEster: {
        tier: "Full Sintetis / Ester",
        products: [
          "Motul 5100 / 7100 Ester 10W-40",
          "Shell Advance Ultra 10W-40",
          "IPONE R4000 RS / Katana",
          "X-TEN Double Ester Sport",
        ],
        note: "Perlindungan maksimal untuk mesin DOHC, RPM tinggi, dan 2–4 silinder.",
      },
    },
  };
}
