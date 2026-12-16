export const LAST_UPDATED_LABEL = "16 Desember 2026";

// [ISI PEMILIK: nomor WhatsApp format 62xxxxxxxxxx, dan email]
export const REPORT_WHATSAPP = "[ISI PEMILIK: nomor WhatsApp format 62xxxxxxxxxx]";
export const REPORT_EMAIL = "[ISI PEMILIK: email]";

// [ISI PEMILIK: sumber data]
export const DATA_SOURCE_SUMMARY =
  "Interval dan rekomendasi bawaan adalah panduan umum dan bisa berbeda per motor dan pemakaian. Selalu cek buku manual motor Anda; interval bisa Anda ubah per komponen.";

function isConfiguredWhatsApp(val: string): boolean {
  return /^62\d{8,15}$/.test(val.trim());
}

function isConfiguredEmail(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed || trimmed.startsWith("[ISI PEMILIK")) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

/**
 * Membangun tautan laporan data keliru (WhatsApp atau fallback mailto).
 * Hanya menerima nama model dan nama komponen — tidak pernah menyertakan
 * odometer, plat nomor, atau catatan pribadi pengguna.
 */
export function buildReportIssueUrl(
  modelName?: string,
  componentName?: string,
  whatsappOverride: string = REPORT_WHATSAPP,
  emailOverride: string = REPORT_EMAIL
): string | null {
  const modelPart = modelName?.trim() || "(isi nama model motor)";
  const compPart = componentName?.trim() || "(isi nama komponen)";
  const message = `Halo RawatMotor, saya ingin melaporkan data yang keliru.\nModel motor: ${modelPart}\nKomponen: ${compPart}`;

  if (isConfiguredWhatsApp(whatsappOverride)) {
    return `https://wa.me/${whatsappOverride.trim()}?text=${encodeURIComponent(
      message
    )}`;
  }

  if (isConfiguredEmail(emailOverride)) {
    const subject = `Laporan Data RawatMotor: ${modelPart}`;
    return `mailto:${emailOverride.trim()}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(message)}`;
  }

  return null;
}
