import { BIKE_MODELS, formatPlainModelTag } from "@/lib/bikeModels";
import type { BikeModelSpec } from "@/lib/bikeModels";
import { getOilRecommendationForVehicle } from "@/lib/oilRecommendations";
import { createPresetComponents } from "@/lib/presets";
import type { MaintenanceComponent, Vehicle } from "@/types/rawatmotor";

function clampMeta(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function getValidBikeModels(): {
  valid: BikeModelSpec[];
  skipped: string[];
} {
  const valid: BikeModelSpec[] = [];
  const skipped: string[] = [];

  for (const model of BIKE_MODELS) {
    const hasCore =
      Boolean(model.id?.trim()) &&
      Boolean(model.brand?.trim()) &&
      Boolean(model.modelName?.trim()) &&
      Boolean(model.category) &&
      Boolean(model.specs);

    if (!hasCore) {
      skipped.push(model.id || model.modelName || "unknown");
      continue;
    }

    const comps = createPresetComponents(model.category, 0, "2026-01-01", {
      ...model.presetOptions,
      deterministicIds: true,
    });
    if (comps.length === 0) {
      skipped.push(model.id);
      continue;
    }

    valid.push(model);
  }

  return { valid, skipped };
}

export function getBikeModelBySlug(slug: string): BikeModelSpec | null {
  const { valid } = getValidBikeModels();
  return valid.find((m) => m.id === slug) ?? null;
}

export function getRelatedBikeModels(
  model: BikeModelSpec,
  count = 5
): BikeModelSpec[] {
  const { valid } = getValidBikeModels();
  const others = valid.filter((m) => m.id !== model.id);

  const sameBrandAndCat = others.filter(
    (m) => m.brand === model.brand && m.category === model.category
  );
  const sameCat = others.filter(
    (m) => m.brand !== model.brand && m.category === model.category
  );
  const sameBrand = others.filter(
    (m) => m.brand === model.brand && m.category !== model.category
  );

  return [...sameBrandAndCat, ...sameCat, ...sameBrand].slice(0, count);
}

export interface ModelScheduleBundle {
  model: BikeModelSpec;
  plainTag: string;
  components: MaintenanceComponent[];
  oilRec: ReturnType<typeof getOilRecommendationForVehicle>;
  notes: string[];
  faqs: { q: string; a: string }[];
  metadataTitle: string;
  metadataDescription: string;
}

export function getScheduleForModel(
  model: BikeModelSpec
): ModelScheduleBundle {
  const components = createPresetComponents(
    model.category,
    0,
    "2026-01-01",
    {
      ...model.presetOptions,
      deterministicIds: true,
    }
  );

  const dummyVehicle: Vehicle = {
    id: model.id,
    name: `${model.brand} ${model.modelName}`,
    plateNumber: "",
    vehicleClass: model.category,
    modelId: model.id,
    specs: model.specs,
    year: 2026,
    currentOdometer: 0,
    dailyKmFallback: 35,
    components,
    serviceLogs: [],
    fuelLogs: [],
    odometerHistory: [],
    createdAt: "2026-01-01",
  };

  const oilRec = getOilRecommendationForVehicle(dummyVehicle);
  const fullName = `${model.brand} ${model.modelName}`;
  const plainTag = formatPlainModelTag(model);

  const notes: string[] = [];
  if (model.driveType === "CVT") {
    const cvt = components.find((c) => c.name.toLowerCase().includes("cvt"));
    const vbelt = components.find((c) => c.name.toLowerCase().includes("v-belt"));
    if (cvt || vbelt) {
      notes.push(
        `Penggerak CVT: bersihkan ruang CVT dan cek roller berkala${
          cvt ? ` tiap ${cvt.intervalKm.toLocaleString("id-ID")} km` : ""
        }${
          vbelt
            ? `, serta periksa keausan V-Belt tiap ${vbelt.intervalKm.toLocaleString("id-ID")} km`
            : ""
        }.`
      );
    }
  } else if (model.driveType === "Rantai") {
    const chain = components.find((c) => c.name.toLowerCase().includes("rantai"));
    notes.push(
      `Penggerak rantai: jaga kekencangan dan pelumasan rantai secara rutin${
        chain
          ? `, dengan perkiraan ganti set rantai & gir tiap ${chain.intervalKm.toLocaleString("id-ID")} km`
          : ""
      }.`
    );
  } else {
    notes.push(
      `Motor listrik (${model.driveType}): tidak memakai oli mesin 4-tak maupun busi; fokus utama ada pada kampas rem, minyak rem, ban, dan sistem penggerak.`
    );
  }

  if (model.coolingSystem === "Cairan") {
    notes.push(
      `Sistem pendingin cairan: periksa level reservoir air radiator (${model.specs.coolantVolume || "sesuai spesifikasi"}) dan kuras coolant berkala.`
    );
  }

  notes.push(
    `Pengereman & ban: ukuran ban standar ${model.specs.frontTire} (depan) dan ${model.specs.rearTire} (belakang) dengan tekanan angin acuan ${model.specs.tirePressureSolo || model.specs.tirePressure}.`
  );

  const firstLubricant = components[0];
  const brakeFront = components.find((c) =>
    c.name.toLowerCase().includes("kampas rem depan")
  );

  const faqs = [
    {
      q: `Kapan jadwal ganti ${firstLubricant?.name ?? "pelumas"} ${fullName}?`,
      a: firstLubricant
        ? `Pada panduan umum RawatMotor, ${firstLubricant.name} untuk ${fullName} dipantau tiap ${firstLubricant.intervalKm.toLocaleString("id-ID")} km atau ${firstLubricant.intervalMonths} bulan, mana yang tercapai lebih dulu.`
        : `Pantau komponen utama ${fullName} berdasarkan jarak tempuh dan waktu pemakaian.`,
    },
    {
      q: `Apa spesifikasi oli dan busi acuan untuk ${fullName}?`,
      a:
        model.category === "motor-listrik"
          ? `${fullName} adalah motor listrik sehingga tidak memerlukan oli mesin 4-tak maupun busi. Gunakan ${oilRec.sae} hanya jika tipe motor memakai oli reducer.`
          : `Panduan umum ${fullName} memakai oli ${oilRec.sae} (${oilRec.jaso}) dengan takaran ${oilRec.capacity}, serta busi acuan ${model.specs.sparkPlug || "sesuai buku manual"}.`,
    },
    {
      q: `Apakah jadwal servis ${fullName} bisa disesuaikan di RawatMotor?`,
      a: `Ya. Setelah menekan "Buka di RawatMotor", Anda dapat memakai fitur Ubah Jadwal pada komponen apa pun (termasuk ${brakeFront?.name ?? "kampas rem"}) dan seluruh data tersimpan lokal di perangkat Anda.`,
    },
  ];

  const baseTitle = `Jadwal Servis ${fullName} | RawatMotor`;
  const metadataTitle =
    baseTitle.length <= 60
      ? baseTitle
      : clampMeta(`Jadwal Servis ${fullName}`, 60);

  const descRaw =
    model.category === "motor-listrik"
      ? `Panduan jadwal servis ${fullName} (${plainTag}): rem, ban, & penggerak EV per km/bulan. Pantau gratis di RawatMotor.`
      : `Panduan jadwal servis ${fullName} (${plainTag}): oli ${oilRec.sae} (${oilRec.capacity}), ${model.driveType}, & ${components.length} komponen per km/bulan.`;
  const metadataDescription = clampMeta(descRaw, 155);

  return {
    model,
    plainTag,
    components,
    oilRec,
    notes,
    faqs,
    metadataTitle,
    metadataDescription,
  };
}
