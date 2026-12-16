export const CERTIFICATE_FOOTER_LEFT =
  "DOKUMEN INSPEKSI MANDIRI · RAWATMOTOR · MRFDL";

export const CERTIFICATE_FOOTER_RIGHT =
  "CATATAN MANDIRI · TERSIMPAN DI PERANGKAT";

export const CERTIFICATE_DISCLAIMER =
  "Data diinput pengguna dan tidak diverifikasi pihak ketiga.";

export const DEMO_WATERMARK_LABEL = "CONTOH · DATA DEMO";

export function formatWorkshopServiceTag(sessionCode: string): string {
  return ` · Dicatat via Mode Bengkel · Kode Sesi #${sessionCode}`;
}
