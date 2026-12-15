import { formatRupiah } from "@/lib/calculations";
import { Vehicle } from "@/types/rawatmotor";

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function toIcsDate(isoDate: string): string {
  return isoDate.replace(/-/g, "");
}

function nextDayIcsDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return toIcsDate(isoDate);
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

function formatUtcStamp(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const hh = String(now.getUTCHours()).padStart(2, "0");
  const mm = String(now.getUTCMinutes()).padStart(2, "0");
  const ss = String(now.getUTCSeconds()).padStart(2, "0");
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function buildVEvent(params: {
  uid: string;
  stamp: string;
  dateISO: string;
  summary: string;
  description: string;
}): string[] {
  const dtStart = toIcsDate(params.dateISO);
  const dtEnd = nextDayIcsDate(params.dateISO);

  return [
    "BEGIN:VEVENT",
    `UID:${params.uid}`,
    `DTSTAMP:${params.stamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${escapeIcsText(params.summary)}`,
    `DESCRIPTION:${escapeIcsText(params.description)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`Pengingat H-14: ${params.summary}`)}`,
    "TRIGGER:-P14D",
    "END:VALARM",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`Pengingat H-3: ${params.summary}`)}`,
    "TRIGGER:-P3D",
    "END:VALARM",
    "END:VEVENT",
  ];
}

export function buildStnkIcsContent(vehicle: Vehicle): string {
  const stamp = formatUtcStamp();
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//RawatMotor by mrfdl//STNK Reminder//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  const taxText =
    vehicle.annualTaxEstimate && vehicle.annualTaxEstimate > 0
      ? `Estimasi Pajak: ${formatRupiah(vehicle.annualTaxEstimate)}`
      : "Estimasi Pajak: Belum diisi";

  if (vehicle.stnkAnnualExpiry) {
    lines.push(
      ...buildVEvent({
        uid: `stnk-annual-${vehicle.id}-${toIcsDate(
          vehicle.stnkAnnualExpiry
        )}@rawatmotor.mrfdl`,
        stamp,
        dateISO: vehicle.stnkAnnualExpiry,
        summary: `Pajak Tahunan STNK · ${vehicle.name} (${vehicle.plateNumber})`,
        description: `Jatuh tempo Pajak Tahunan (PKB & SWDKLLJ) untuk ${vehicle.name} (${vehicle.plateNumber}).\n${taxText}\nSiapkan KTP, STNK asli, dan dana sebelum jatuh tempo.`,
      })
    );
  }

  if (vehicle.stnkFiveYearExpiry) {
    lines.push(
      ...buildVEvent({
        uid: `stnk-5yr-${vehicle.id}-${toIcsDate(
          vehicle.stnkFiveYearExpiry
        )}@rawatmotor.mrfdl`,
        stamp,
        dateISO: vehicle.stnkFiveYearExpiry,
        summary: `Pajak 5 Tahunan / Ganti Kaleng · ${vehicle.name} (${vehicle.plateNumber})`,
        description: `Masa berlaku plat nomor & STNK 5 tahunan untuk ${vehicle.name} (${vehicle.plateNumber}).\n${taxText}\nSiapkan BPKB, STNK, KTP, dan lakukan cek fisik kendaraan di Samsat.`,
      })
    );
  }

  if (vehicle.simExpiry) {
    lines.push(
      ...buildVEvent({
        uid: `sim-c-${vehicle.id}-${toIcsDate(
          vehicle.simExpiry
        )}@rawatmotor.mrfdl`,
        stamp,
        dateISO: vehicle.simExpiry,
        summary: `Perpanjangan SIM C · ${vehicle.name}`,
        description: `Batas masa berlaku SIM C pengendara ${vehicle.name} (${vehicle.plateNumber}).\nSiapkan KTP asli, SIM C lama, dan perpanjang sebelum tanggal berakhir.`,
      })
    );
  }

  lines.push("END:VCALENDAR", "");
  return lines.join("\r\n");
}

export function downloadStnkReminderIcs(vehicle: Vehicle): void {
  if (
    !vehicle.stnkAnnualExpiry &&
    !vehicle.stnkFiveYearExpiry &&
    !vehicle.simExpiry
  ) {
    return;
  }
  const content = buildStnkIcsContent(vehicle);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const slug = vehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const link = document.createElement("a");
  link.href = url;
  link.download = `pengingat-stnk-${slug}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
