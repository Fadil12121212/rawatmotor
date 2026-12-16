import {
  calculateHealthSummary,
  formatDateID,
  formatNumber,
  formatRupiah,
  getTodayISO,
  sortEvaluationsForDisplay,
} from "@/lib/calculations";
import {
  CERTIFICATE_DISCLAIMER,
  CERTIFICATE_FOOTER_LEFT,
  CERTIFICATE_FOOTER_RIGHT,
  DEMO_WATERMARK_LABEL,
  formatWorkshopServiceTag,
} from "@/lib/certificateText";
import { getPaintSwatch } from "@/lib/presets";
import { wrapTextLines } from "@/lib/textWrap";
import { ComponentEvaluation, TripLog, Vehicle } from "@/types/rawatmotor";

export type ShareCardFormat =
  | "card-only"
  | "with-backdrop"
  | "transparent-sticker"
  | "route-decal"
  | "wear-receipt"
  | "transparent-wear-receipt"
  | "sertifikat-rawat";

export interface TripWearLine {
  name: string;
  wearPct: number;
}

const MAX_SAFARI_CANVAS_HEIGHT = 1800; // at dpr=2 -> 3600px (under 4096px Safari iOS limit)
const MIN_CERTIFICATE_HEIGHT = 1120;
const MIN_RECEIPT_HEIGHT = 1080;

export function resolveCanvasFonts(): { sans: string; mono: string } {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      sans: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
    };
  }
  const rootStyle = getComputedStyle(document.documentElement);
  const bodyStyle = getComputedStyle(document.body);
  const jakarta = rootStyle.getPropertyValue("--font-plus-jakarta").trim();
  const jetbrains = rootStyle.getPropertyValue("--font-jetbrains-mono").trim();
  const bodyFont = bodyStyle.fontFamily?.trim();

  const sans = jakarta || bodyFont || "'Plus Jakarta Sans', sans-serif";
  const mono = jetbrains || "'JetBrains Mono', monospace";
  return { sans, mono };
}

export async function ensureCanvasFontsLoaded(): Promise<{
  sans: string;
  mono: string;
}> {
  const fonts = resolveCanvasFonts();
  if (typeof document === "undefined" || !("fonts" in document)) {
    return fonts;
  }
  try {
    await document.fonts.ready;
    await Promise.allSettled([
      document.fonts.load(`600 24px ${fonts.sans}`),
      document.fonts.load(`700 40px ${fonts.sans}`),
      document.fonts.load(`800 44px ${fonts.sans}`),
      document.fonts.load(`600 20px ${fonts.mono}`),
      document.fonts.load(`700 24px ${fonts.mono}`),
      document.fonts.load(`700 44px ${fonts.mono}`),
    ]);
  } catch {
    // Fallback gracefully if FontFaceSet.load is unavailable
  }
  return fonts;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): { lines: string[]; nextY: number } {
  const lines = wrapTextLines(
    text,
    maxWidth,
    (candidate) => ctx.measureText(candidate).width,
    maxLines
  );
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
  return {
    lines,
    nextY: y + Math.max(1, lines.length) * lineHeight,
  };
}

export function computeTripWearLines(
  tripDistanceKm: number,
  evaluations: ComponentEvaluation[]
): { lines: TripWearLine[]; totalWearPct: number } {
  const lines = evaluations.slice(0, 7).map((ev) => {
    const raw =
      ev.component.intervalKm > 0
        ? (tripDistanceKm / ev.component.intervalKm) * 100
        : 0;
    const wearPct = Math.round(raw * 10) / 10;
    return {
      name: ev.component.name,
      wearPct,
    };
  });
  const totalWearPct =
    Math.round(lines.reduce((sum, l) => sum + l.wearPct, 0) * 10) / 10;
  return { lines, totalWearPct };
}

function drawTornEdge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  toothWidth: number,
  toothHeight: number,
  top: boolean
) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  const count = Math.floor(width / toothWidth);
  for (let i = 0; i < count; i++) {
    const midX = x + i * toothWidth + toothWidth / 2;
    const endX = x + (i + 1) * toothWidth;
    const tipY = top ? y - toothHeight : y + toothHeight;
    ctx.lineTo(midX, tipY);
    ctx.lineTo(endX, y);
  }
  ctx.lineTo(x + width, y);
}

function loadImageAsync(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderShareCardCanvas(
  canvas: HTMLCanvasElement,
  format: ShareCardFormat,
  vehicle: Vehicle,
  trip: TripLog,
  evaluations: ComponentEvaluation[],
  bikePhotoDataUrl?: string | null,
  isDemoMode = false
): Promise<void> {
  const { sans, mono } = await ensureCanvasFontsLoaded();
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const width = 1080;
  const dpr = 2;
  const paint = getPaintSwatch(vehicle.paintColor);
  const receiptNo = trip.id.slice(-6).toUpperCase().padStart(6, "4");
  const { lines: wearLines, totalWearPct } = computeTripWearLines(
    trip.distanceKm,
    evaluations
  );

  // Measure dynamic layout for Sertifikat Rawat & Struk before sizing canvas
  let height = 1080;

  if (format === "with-backdrop") {
    height = 1920;
  } else if (
    format === "wear-receipt" ||
    format === "transparent-wear-receipt"
  ) {
    const rw = width - 240;
    const headerMaxW = rw - 96;
    ctx.font = `600 22px ${mono}`;
    const vehHeaderLines = wrapTextLines(
      `${vehicle.name.toUpperCase()} · ${formatDateID(trip.date).toUpperCase()}`,
      headerMaxW,
      (s) => ctx.measureText(s).width,
      2
    );
    const tripHeaderLines = wrapTextLines(
      `TRIP: ${formatNumber(trip.distanceKm, 1)} KM (${trip.durationMinutes} MNT)`,
      headerMaxW,
      (s) => ctx.measureText(s).width,
      2
    );
    const headerExtra =
      (Math.max(1, vehHeaderLines.length) - 1) * 30 +
      (Math.max(1, tripHeaderLines.length) - 1) * 30;

    ctx.font = `600 24px ${mono}`;
    const rowMaxNameW = rw - 96 - 140;
    let rowsHeight = 0;
    for (const line of wearLines) {
      const wrapped = wrapTextLines(
        line.name.toUpperCase(),
        rowMaxNameW,
        (s) => ctx.measureText(s).width,
        2
      );
      rowsHeight += wrapped.length > 1 ? 92 : 72;
    }

    const receiptBodyH = 296 + headerExtra + rowsHeight + 170;
    height = Math.min(
      MAX_SAFARI_CANVAS_HEIGHT,
      Math.max(MIN_RECEIPT_HEIGHT, receiptBodyH + 180)
    );
  } else if (format === "sertifikat-rawat") {
    const cw = width - 112;
    const photoBoxW = 340;
    const photoBoxH = 240;
    const infoW = cw - 96 - photoBoxW - 36;

    ctx.font = `800 30px ${sans}`;
    const titleLines = wrapTextLines(
      vehicle.name,
      infoW,
      (s) => ctx.measureText(s).width,
      2
    );
    const heroHeight = Math.max(photoBoxH, 240 + (titleLines.length - 1) * 34);
    const specsHeight = vehicle.specs ? 146 : 0;

    // Component grid (4 boxes, 2 rows x 2 cols, height 76 each + 16 gap)
    const compSectionH = 28 + 2 * 76 + 16 + 34;

    // Service logs (max 6 + optional "+ N riwayat lain")
    const allServices = [...(vehicle.serviceLogs ?? [])].sort(
      (a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer
    );
    const recentServices = allServices.slice(0, 6);
    const extraServicesCount = Math.max(0, allServices.length - 6);

    let serviceRowsH = 0;
    if (recentServices.length === 0) {
      serviceRowsH = 64;
    } else {
      for (const srv of recentServices) {
        ctx.font = `700 19px ${sans}`;
        const itemLines = wrapTextLines(
          srv.items.map((i) => i.componentName).join(", "),
          cw - 136 - 160,
          (s) => ctx.measureText(s).width,
          2
        );
        ctx.font = `500 15px ${mono}`;
        const verifiedTag =
          srv.mechanicVerified && srv.workshopSessionCode
            ? formatWorkshopServiceTag(srv.workshopSessionCode)
            : "";
        const metaLines = wrapTextLines(
          `${formatDateID(srv.date)} · ${formatNumber(srv.odometer)} km · ${
            srv.workshop || "Bengkel"
          }${verifiedTag}`,
          cw - 136 - 160,
          (s) => ctx.measureText(s).width,
          2
        );
        const boxH =
          44 +
          Math.max(1, itemLines.length) * 24 +
          Math.max(1, metaLines.length) * 20;
        serviceRowsH += boxH + 12;
      }
      if (extraServicesCount > 0) {
        serviceRowsH += 34;
      }
    }

    const totalCardH =
      126 + heroHeight + 34 + specsHeight + compSectionH + 34 + serviceRowsH + 110;
    height = Math.min(
      MAX_SAFARI_CANVAS_HEIGHT,
      Math.max(MIN_CERTIFICATE_HEIGHT, totalCardH + 112)
    );
  }

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const needsPhoto =
    Boolean(bikePhotoDataUrl) &&
    (format === "card-only" ||
      format === "with-backdrop" ||
      format === "sertifikat-rawat");
  const photoImg =
    needsPhoto && bikePhotoDataUrl
      ? await loadImageAsync(bikePhotoDataUrl)
      : null;

  // 1. WITH BACKDROP (9:16 Story)
  if (format === "with-backdrop") {
    ctx.fillStyle = "#141312";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = paint.hex;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(0, 0, width, 620);
    ctx.globalAlpha = 1;
  }

  // 2. CARD ONLY or WITH BACKDROP
  if (format === "card-only" || format === "with-backdrop") {
    const cardX = 90;
    const cardY = format === "with-backdrop" ? 520 : 120;
    const cardW = width - 180;
    const cardH = 840;

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 36);
    ctx.fill();

    ctx.strokeStyle = "#DCD9D0";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = paint.hex;
    ctx.fillRect(cardX + 48, cardY + 54, 72, 12);

    ctx.textAlign = "left";
    ctx.fillStyle = "#0F766E";
    ctx.font = `800 26px ${sans}`;
    ctx.fillText("RAWATMOTOR", cardX + 48, cardY + 114);

    if (isDemoMode) {
      ctx.font = `700 16px ${mono}`;
      ctx.fillStyle = "#D97706";
      ctx.fillText(
        DEMO_WATERMARK_LABEL,
        cardX + 48,
        cardY + 140
      );
    }

    if (photoImg) {
      const thumbSize = 156;
      const tx = cardX + cardW - 48 - thumbSize;
      const ty = cardY + 54;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(tx, ty, thumbSize, thumbSize, 20);
      ctx.fillStyle = "#F5F4F0";
      ctx.fill();
      ctx.clip();
      const ratio = Math.min(
        thumbSize / photoImg.width,
        thumbSize / photoImg.height
      );
      const dw = photoImg.width * ratio;
      const dh = photoImg.height * ratio;
      ctx.drawImage(
        photoImg,
        tx + (thumbSize - dw) / 2,
        ty + (thumbSize - dh) / 2,
        dw,
        dh
      );
      ctx.restore();
    }

    const titleMaxW = photoImg ? cardW - 96 - 176 : cardW - 96;
    ctx.fillStyle = "#18181B";
    ctx.font = `800 40px ${sans}`;
    const nameRes = drawWrappedText(
      ctx,
      vehicle.name,
      cardX + 48,
      cardY + 178,
      titleMaxW,
      46,
      2
    );

    ctx.fillStyle = "#52525B";
    ctx.font = `600 22px ${mono}`;
    drawWrappedText(
      ctx,
      `${trip.title} · ${formatDateID(trip.date)}`,
      cardX + 48,
      nameRes.nextY + 4,
      titleMaxW,
      28,
      2
    );

    const statsStartY = Math.max(cardY + 308, nameRes.nextY + 64);
    const stats = [
      { label: "JARAK TEMPUH", val: `${formatNumber(trip.distanceKm, 1)} km` },
      { label: "DURASI", val: `${trip.durationMinutes} mnt` },
      { label: "KECEPATAN RATA-RATA", val: `${trip.avgSpeedKmh} km/j` },
    ];
    stats.forEach((s, idx) => {
      const sy = statsStartY + idx * 134;
      ctx.fillStyle = "#F5F4F0";
      ctx.beginPath();
      ctx.roundRect(cardX + 48, sy, cardW - 96, 110, 20);
      ctx.fill();

      ctx.fillStyle = "#71717A";
      ctx.font = `700 18px ${sans}`;
      ctx.fillText(s.label, cardX + 76, sy + 40);

      ctx.fillStyle = "#18181B";
      ctx.font = `700 38px ${mono}`;
      ctx.fillText(s.val, cardX + 76, sy + 88);
    });

    ctx.fillStyle = "#71717A";
    ctx.font = `500 19px ${mono}`;
    drawWrappedText(
      ctx,
      `ODOMETER: ${formatNumber(trip.endOdometer)} KM · ${vehicle.plateNumber}`,
      cardX + 48,
      cardY + cardH - 54,
      cardW - 96,
      24,
      2
    );
    return;
  }

  // 3. TRANSPARENT STICKER
  if (format === "transparent-sticker") {
    const sx = 90;
    const sy = 250;
    const sw = width - 180;
    const sh = 580;

    ctx.fillStyle = "rgba(24, 24, 27, 0.88)";
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 36);
    ctx.fill();

    ctx.strokeStyle = paint.hex;
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 26px ${sans}`;
    ctx.fillText("RAWATMOTOR · TRIP STICKER", sx + 48, sy + 74);

    if (isDemoMode) {
      ctx.textAlign = "right";
      ctx.fillStyle = "#FBBF24";
      ctx.font = `700 15px ${mono}`;
      ctx.fillText(DEMO_WATERMARK_LABEL, sx + sw - 48, sy + 72);
      ctx.textAlign = "left";
    }

    ctx.fillStyle = "#A1A1AA";
    ctx.font = `600 22px ${sans}`;
    const subRes = drawWrappedText(
      ctx,
      `${vehicle.name} · ${formatDateID(trip.date)}`,
      sx + 48,
      sy + 118,
      sw - 96,
      28,
      2
    );

    const distY = Math.max(sy + 266, subRes.nextY + 94);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 92px ${mono}`;
    ctx.fillText(`${formatNumber(trip.distanceKm, 1)} KM`, sx + 48, distY);

    ctx.fillStyle = "#34D399";
    ctx.font = `700 30px ${mono}`;
    ctx.fillText(
      `${trip.durationMinutes} MENIT  ·  ${trip.avgSpeedKmh} KM/J`,
      sx + 48,
      distY + 76
    );

    ctx.fillStyle = "#D4D4D8";
    ctx.font = `500 23px ${sans}`;
    drawWrappedText(
      ctx,
      `Rute: ${trip.title}`,
      sx + 48,
      sy + sh - 86,
      sw - 96,
      30,
      2
    );
    return;
  }

  // 4. ROUTE DECAL
  if (format === "route-decal") {
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 12;

    if (trip.routePoints && trip.routePoints.length >= 2) {
      const lats = trip.routePoints.map((p) => p.lat);
      const lons = trip.routePoints.map((p) => p.lon);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLon = Math.min(...lons);
      const maxLon = Math.max(...lons);
      const latSpan = Math.max(0.0005, maxLat - minLat);
      const lonSpan = Math.max(0.0005, maxLon - minLon);

      const boxX = 88;
      const boxY = 90;
      const boxW = 904;
      const boxH = 260;
      const scale = Math.min(boxW / lonSpan, boxH / latSpan);
      const offsetX = boxX + (boxW - lonSpan * scale) / 2;
      const offsetY = boxY + (boxH - latSpan * scale) / 2;

      const toXY = (pt: { lat: number; lon: number }) => ({
        x: offsetX + (pt.lon - minLon) * scale,
        y: offsetY + (maxLat - pt.lat) * scale,
      });

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      trip.routePoints.forEach((pt, idx) => {
        const { x, y } = toXY(pt);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      const startPt = toXY(trip.routePoints[0]);
      const endPt = toXY(trip.routePoints[trip.routePoints.length - 1]);

      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.arc(startPt.x, startPt.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = "#E11D48";
      ctx.beginPath();
      ctx.arc(endPt.x, endPt.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(96, 300);
      ctx.bezierCurveTo(280, 140, 460, 320, 680, 190);
      ctx.bezierCurveTo(800, 120, 910, 210, 975, 155);
      ctx.stroke();
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 124px ${mono}`;
    ctx.fillText(`${formatNumber(trip.distanceKm, 1)} KM`, 72, 490);

    ctx.font = `800 40px ${sans}`;
    const routeRes = drawWrappedText(
      ctx,
      (trip.routeName || trip.title || vehicle.name).toUpperCase(),
      72,
      564,
      width - 144,
      48,
      2
    );

    ctx.font = `600 28px ${mono}`;
    const metaRes = drawWrappedText(
      ctx,
      `${vehicle.name.toUpperCase()} · ${formatDateID(trip.date).toUpperCase()} · ${trip.avgSpeedKmh} KM/J`,
      72,
      routeRes.nextY + 12,
      width - 144,
      36,
      2
    );

    ctx.font = `700 24px ${mono}`;
    drawWrappedText(
      ctx,
      isDemoMode
        ? `RAWATMOTOR · MRFDL · ${DEMO_WATERMARK_LABEL}`
        : "RAWATMOTOR · MRFDL",
      72,
      metaRes.nextY + 28,
      width - 144,
      30,
      2
    );
    ctx.shadowBlur = 0;
    return;
  }

  // 7. SERTIFIKAT RIWAYAT RAWAT (Dynamic Height, Safe under 1800px)
  if (format === "sertifikat-rawat") {
    ctx.fillStyle = "#F5F4F0";
    ctx.fillRect(0, 0, width, height);

    const cx = 56;
    const cy = 56;
    const cw = width - 112;
    const ch = height - 112;

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 32);
    ctx.fill();
    ctx.strokeStyle = "#DCD9D0";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = paint.hex;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, 16, [32, 32, 0, 0]);
    ctx.fill();

    // Header
    ctx.fillStyle = "#0F766E";
    ctx.font = `700 22px ${mono}`;
    ctx.textAlign = "left";
    ctx.fillText("RAWATMOTOR · SERTIFIKAT RIWAYAT RAWAT", cx + 48, cy + 72);

    ctx.fillStyle = "#71717A";
    ctx.font = `600 18px ${mono}`;
    ctx.textAlign = "right";
    ctx.fillText(
      `NO. CERT-${receiptNo} · ${formatDateID(getTodayISO()).toUpperCase()}`,
      cx + cw - 48,
      cy + 72
    );

    if (isDemoMode) {
      ctx.fillStyle = "#D97706";
      ctx.font = `700 14px ${mono}`;
      ctx.textAlign = "left";
      ctx.fillText(DEMO_WATERMARK_LABEL, cx + 48, cy + 92);
    }

    ctx.strokeStyle = "#ECEAE3";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 48, cy + 98);
    ctx.lineTo(cx + cw - 48, cy + 98);
    ctx.stroke();

    // Vehicle Hero Section
    const photoBoxX = cx + 48;
    const photoBoxY = cy + 126;
    const photoBoxW = 340;
    const photoBoxH = 240;

    ctx.fillStyle = "#ECEAE3";
    ctx.beginPath();
    ctx.roundRect(photoBoxX, photoBoxY, photoBoxW, photoBoxH, 20);
    ctx.fill();

    if (photoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(photoBoxX, photoBoxY, photoBoxW, photoBoxH, 20);
      ctx.clip();
      const pad = 12;
      const maxW = photoBoxW - pad * 2;
      const maxH = photoBoxH - pad * 2;
      const scale = Math.min(maxW / photoImg.width, maxH / photoImg.height);
      const dw = photoImg.width * scale;
      const dh = photoImg.height * scale;
      ctx.drawImage(
        photoImg,
        photoBoxX + (photoBoxW - dw) / 2,
        photoBoxY + (photoBoxH - dh) / 2,
        dw,
        dh
      );
      ctx.restore();
    } else {
      ctx.fillStyle = paint.hex;
      ctx.beginPath();
      ctx.roundRect(photoBoxX + 120, photoBoxY + 60, 100, 100, 22);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 36px ${sans}`;
      ctx.textAlign = "center";
      ctx.fillText("RM", photoBoxX + 170, photoBoxY + 122);
      ctx.fillStyle = "#71717A";
      ctx.font = `600 16px ${mono}`;
      ctx.fillText(vehicle.plateNumber, photoBoxX + 170, photoBoxY + 195);
    }

    const infoX = photoBoxX + photoBoxW + 36;
    const infoMaxW = cx + cw - 48 - infoX;

    ctx.textAlign = "left";
    ctx.fillStyle = "#18181B";
    ctx.font = `800 30px ${sans}`;
    const vehTitleRes = drawWrappedText(
      ctx,
      vehicle.name,
      infoX,
      photoBoxY + 36,
      infoMaxW,
      36,
      2
    );

    ctx.fillStyle = "#52525B";
    ctx.font = `600 19px ${mono}`;
    drawWrappedText(
      ctx,
      `${vehicle.plateNumber} · TAHUN ${vehicle.year}`,
      infoX,
      vehTitleRes.nextY + 2,
      infoMaxW,
      24,
      1
    );

    const odoLabelY = vehTitleRes.nextY + 46;
    ctx.fillStyle = "#71717A";
    ctx.font = `700 15px ${sans}`;
    ctx.fillText("ODOMETER TERAKHIR", infoX, odoLabelY);

    ctx.fillStyle = "#18181B";
    ctx.font = `700 40px ${mono}`;
    ctx.fillText(
      `${formatNumber(vehicle.currentOdometer)} km`,
      infoX,
      odoLabelY + 42
    );

    const healthSummary = calculateHealthSummary(evaluations);
    const hasScore = healthSummary.isEnoughData && healthSummary.score !== null;
    const healthScore = healthSummary.score ?? 0;
    const verdictColor = !hasScore
      ? "#71717A"
      : healthScore >= 75
        ? "#059669"
        : healthScore >= 45
          ? "#D97706"
          : "#E11D48";
    const verdictLabel = !hasScore
      ? `${healthSummary.recordedCount}/${healthSummary.totalCount} TERCATAT`
      : healthScore >= 75
        ? "SIAP JALAN"
        : healthScore >= 45
          ? "PERIKSA SEGERA"
          : "PERLU SERVIS";

    const badgeText = !hasScore
      ? `BELUM CUKUP DATA · ${verdictLabel}`
      : `SKOR ${healthScore}% · ${verdictLabel}`;

    const badgeY = odoLabelY + 60;
    const maxBadgeW = infoMaxW;
    ctx.font = `700 18px ${mono}`;
    let badgeFont = `700 18px ${mono}`;
    let badgeLines = [badgeText];
    if (ctx.measureText(badgeText).width + 32 > maxBadgeW) {
      badgeFont = `700 15px ${mono}`;
      ctx.font = badgeFont;
      if (ctx.measureText(badgeText).width + 32 > maxBadgeW) {
        badgeLines = wrapTextLines(
          badgeText,
          maxBadgeW - 32,
          (s) => ctx.measureText(s).width,
          2
        );
      }
    }
    const maxLineW = Math.max(
      ...badgeLines.map((l) => ctx.measureText(l).width)
    );
    const badgeW = Math.min(maxBadgeW, Math.ceil(maxLineW) + 32);
    const badgeH = badgeLines.length > 1 ? 56 : 42;

    ctx.fillStyle = verdictColor;
    ctx.beginPath();
    ctx.roundRect(infoX, badgeY, badgeW, badgeH, 12);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = badgeFont;
    badgeLines.forEach((line, idx) => {
      const ly =
        badgeLines.length > 1 ? badgeY + 23 + idx * 20 : badgeY + 27;
      ctx.fillText(line, infoX + 16, ly);
    });

    // OEM Specs Strip
    let cursorY = Math.max(photoBoxY + photoBoxH, badgeY + badgeH) + 30;
    if (vehicle.specs) {
      ctx.fillStyle = "#ECEAE3";
      ctx.beginPath();
      ctx.roundRect(cx + 48, cursorY, cw - 96, 112, 16);
      ctx.fill();

      const specCols = [
        {
          label: "OLI MESIN",
          val: `${vehicle.specs.engineOilVolume}${
            vehicle.specs.oilSpec ? ` · ${vehicle.specs.oilSpec}` : ""
          }`,
        },
        {
          label: "BAN (D/B)",
          val: `${vehicle.specs.frontTire} / ${vehicle.specs.rearTire}`,
        },
        {
          label: "BBM & BUSI",
          val: `${vehicle.specs.recommendedRon || "-"} · ${
            vehicle.specs.sparkPlug
          }`,
        },
      ];
      specCols.forEach((sc, i) => {
        const sx = cx + 72 + i * 288;
        ctx.textAlign = "left";
        ctx.fillStyle = "#71717A";
        ctx.font = `700 15px ${sans}`;
        ctx.fillText(sc.label, sx, cursorY + 34);
        ctx.fillStyle = "#18181B";
        ctx.font = `700 18px ${mono}`;
        drawWrappedText(ctx, sc.val, sx, cursorY + 64, 260, 22, 2);
      });
      cursorY += 140;
    }

    // Top 4 Component Conditions
    ctx.textAlign = "left";
    ctx.fillStyle = "#18181B";
    ctx.font = `800 20px ${sans}`;
    ctx.fillText("KONDISI KOMPONEN UTAMA", cx + 48, cursorY + 8);
    cursorY += 28;

    const topComps = sortEvaluationsForDisplay(evaluations).slice(0, 4);
    const compBoxW = 424;
    const compBoxH = 74;
    topComps.forEach((ev, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = cx + 48 + col * 442;
      const by = cursorY + row * (compBoxH + 14);
      ctx.fillStyle = "#FAFAF8";
      ctx.beginPath();
      ctx.roundRect(bx, by, compBoxW, compBoxH, 12);
      ctx.fill();
      ctx.strokeStyle = "#DCD9D0";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const dotColor =
        ev.status === "Aman"
          ? "#059669"
          : ev.status === "Segera Ganti"
            ? "#D97706"
            : ev.status === "Belum dicatat"
              ? "#71717A"
              : "#E11D48";
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(bx + 22, by + 37, 7, 0, Math.PI * 2);
      ctx.fill();

      const rightLabel =
        ev.status === "Belum dicatat" ? "Belum dicatat" : `${ev.remainingPct}%`;
      ctx.font =
        ev.status === "Belum dicatat" ? `600 14px ${sans}` : `700 19px ${mono}`;
      const rightW = Math.ceil(ctx.measureText(rightLabel).width);
      ctx.fillStyle = dotColor;
      ctx.textAlign = "right";
      ctx.fillText(rightLabel, bx + compBoxW - 18, by + 43);

      ctx.fillStyle = "#18181B";
      ctx.font = `700 18px ${sans}`;
      ctx.textAlign = "left";
      const nameMaxW = compBoxW - 42 - rightW - 28;
      const nameLines = wrapTextLines(
        ev.component.name,
        nameMaxW,
        (s) => ctx.measureText(s).width,
        2
      );
      const startTextY = nameLines.length > 1 ? by + 30 : by + 43;
      nameLines.forEach((line, lIdx) => {
        ctx.fillText(line, bx + 42, startTextY + lIdx * 22);
      });
    });

    cursorY += 2 * (compBoxH + 14) + 22;

    // Recent Service Logs (up to 6 + "+ N riwayat lain")
    ctx.textAlign = "left";
    ctx.fillStyle = "#18181B";
    ctx.font = `800 20px ${sans}`;
    ctx.fillText("RIWAYAT SERVIS TERAKHIR", cx + 48, cursorY);
    cursorY += 22;

    const allServices = [...(vehicle.serviceLogs ?? [])].sort(
      (a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer
    );
    const recentServices = allServices.slice(0, 6);
    const extraServicesCount = Math.max(0, allServices.length - 6);

    if (recentServices.length === 0) {
      ctx.fillStyle = "#71717A";
      ctx.font = `500 20px ${sans}`;
      ctx.fillText("Belum ada riwayat servis tercatat.", cx + 48, cursorY + 34);
    } else {
      let sy = cursorY;
      const innerRowW = cw - 96;
      const textColMaxW = innerRowW - 40 - 150;

      recentServices.forEach((srv, idx) => {
        ctx.font = `700 19px ${sans}`;
        const itemLines = wrapTextLines(
          srv.items.map((i) => i.componentName).join(", "),
          textColMaxW,
          (s) => ctx.measureText(s).width,
          2
        );
        ctx.font = `500 15px ${mono}`;
        const verifiedTag =
          srv.mechanicVerified && srv.workshopSessionCode
            ? formatWorkshopServiceTag(srv.workshopSessionCode)
            : "";
        const metaText = `${formatDateID(srv.date)} · ${formatNumber(
          srv.odometer
        )} km · ${srv.workshop || "Bengkel"}${verifiedTag}`;
        const metaLines = wrapTextLines(
          metaText,
          textColMaxW,
          (s) => ctx.measureText(s).width,
          2
        );
        const boxH =
          40 +
          Math.max(1, itemLines.length) * 24 +
          Math.max(1, metaLines.length) * 20;

        if (sy + boxH > cy + ch - 110) return;

        ctx.fillStyle = idx % 2 === 0 ? "#FAFAF8" : "#FFFFFF";
        ctx.beginPath();
        ctx.roundRect(cx + 48, sy, innerRowW, boxH, 12);
        ctx.fill();
        ctx.strokeStyle = "#ECEAE3";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = "#18181B";
        ctx.font = `700 19px ${sans}`;
        itemLines.forEach((line, lIdx) => {
          ctx.fillText(line, cx + 68, sy + 28 + lIdx * 24);
        });

        const metaStartY = sy + 28 + Math.max(1, itemLines.length) * 24 + 2;
        ctx.fillStyle = "#71717A";
        ctx.font = `500 15px ${mono}`;
        metaLines.forEach((line, lIdx) => {
          ctx.fillText(line, cx + 68, metaStartY + lIdx * 20);
        });

        ctx.textAlign = "right";
        ctx.fillStyle = "#0F766E";
        ctx.font = `700 19px ${mono}`;
        ctx.fillText(formatRupiah(srv.totalCost), cx + cw - 68, sy + 32);
        if (srv.mechanicVerified && srv.workshopSessionCode) {
          ctx.fillStyle = "#059669";
          ctx.font = `700 13px ${mono}`;
          ctx.fillText(`#${srv.workshopSessionCode}`, cx + cw - 68, sy + 54);
        }

        sy += boxH + 12;
      });

      if (extraServicesCount > 0 && sy + 24 < cy + ch - 90) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#71717A";
        ctx.font = `600 15px ${mono}`;
        ctx.fillText(
          `+ ${extraServicesCount} riwayat lain`,
          cx + 68,
          sy + 18
        );
      }
    }

    // Footer (measureText-aware so left, right, and disclaimer never collide or clip)
    const maxFooterW = cw - 96;
    ctx.font = `600 15px ${mono}`;
    const leftW = ctx.measureText(CERTIFICATE_FOOTER_LEFT).width;
    const rightW = ctx.measureText(CERTIFICATE_FOOTER_RIGHT).width;
    const fitsSingleRow = leftW + rightW + 24 <= maxFooterW;

    if (fitsSingleRow) {
      ctx.textAlign = "left";
      ctx.fillStyle = "#71717A";
      ctx.fillText(CERTIFICATE_FOOTER_LEFT, cx + 48, cy + ch - 54);
      ctx.textAlign = "right";
      ctx.fillStyle = "#0F766E";
      ctx.fillText(CERTIFICATE_FOOTER_RIGHT, cx + cw - 48, cy + ch - 54);
    } else {
      ctx.textAlign = "left";
      ctx.fillStyle = "#71717A";
      ctx.fillText(CERTIFICATE_FOOTER_LEFT, cx + 48, cy + ch - 74);
      ctx.fillStyle = "#0F766E";
      ctx.fillText(CERTIFICATE_FOOTER_RIGHT, cx + 48, cy + ch - 54);
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#71717A";
    ctx.font = `500 14px ${sans}`;
    const disclaimerLines = wrapTextLines(
      CERTIFICATE_DISCLAIMER,
      maxFooterW,
      (s) => ctx.measureText(s).width,
      2
    );
    disclaimerLines.forEach((line, idx) => {
      const baseY =
        disclaimerLines.length > 1 ? cy + ch - 34 + idx * 18 : cy + ch - 26;
      ctx.fillText(line, cx + 48, baseY);
    });
    return;
  }

  // 5 & 6. WEAR RECEIPT (Paper or Transparent - Dynamic Height)
  const isTransparent = format === "transparent-wear-receipt";
  const rx = 120;
  const ry = 90;
  const rw = width - 240;
  const rh = height - 180;

  if (!isTransparent) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(rx, ry, rw, rh);

    ctx.fillStyle = "#FFFFFF";
    drawTornEdge(ctx, rx, ry, rw, 24, 14, true);
    ctx.fill();

    drawTornEdge(ctx, rx, ry + rh, rw, 24, 14, false);
    ctx.fill();

    ctx.strokeStyle = "#DCD9D0";
    ctx.lineWidth = 2;
    ctx.strokeRect(rx, ry, rw, rh);
  }

  const inkPrimary = isTransparent ? "#FFFFFF" : "#18181B";
  const inkMuted = isTransparent ? "rgba(255,255,255,0.8)" : "#52525B";
  const dividerColor = isTransparent ? "rgba(255,255,255,0.4)" : "#A1A1AA";

  if (isTransparent) {
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 10;
  }

  ctx.save();
  ctx.translate(width / 2 - 155, ry + 54);
  ctx.strokeStyle = inkPrimary;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(18, 18, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, 28);
  ctx.lineTo(28, 8);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = inkPrimary;
  ctx.font = `700 42px ${mono}`;
  ctx.fillText("RAWATMOTOR", width / 2 + 22, ry + 86);

  ctx.fillStyle = inkMuted;
  ctx.font = `600 22px ${mono}`;
  ctx.fillText(`STRUK KEAUSAN · NO. ${receiptNo}`, width / 2, ry + 128);

  const vehHeaderRes = drawWrappedText(
    ctx,
    `${vehicle.name.toUpperCase()} · ${formatDateID(trip.date).toUpperCase()}`,
    width / 2,
    ry + 162,
    rw - 96,
    30,
    2
  );
  const tripHeaderRes = drawWrappedText(
    ctx,
    `TRIP: ${formatNumber(trip.distanceKm, 1)} KM (${trip.durationMinutes} MNT)`,
    width / 2,
    vehHeaderRes.nextY + 4,
    rw - 96,
    30,
    2
  );

  const dividerY = tripHeaderRes.nextY + 12;
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(rx + 48, dividerY);
  ctx.lineTo(rx + rw - 48, dividerY);
  ctx.stroke();
  ctx.setLineDash([]);

  let ly = dividerY + 58;
  const rowMaxNameW = rw - 96 - 140;
  wearLines.forEach((line) => {
    ctx.textAlign = "left";
    ctx.fillStyle = inkPrimary;
    ctx.font = `600 24px ${mono}`;
    const nameRes = drawWrappedText(
      ctx,
      line.name.toUpperCase(),
      rx + 48,
      ly,
      rowMaxNameW,
      30,
      2
    );

    ctx.textAlign = "right";
    ctx.fillStyle = isTransparent ? "#FBBF24" : "#E11D48";
    ctx.font = `700 26px ${mono}`;
    ctx.fillText(`-${line.wearPct.toFixed(1)}%`, rx + rw - 48, ly);

    ly += nameRes.lines.length > 1 ? 92 : 72;
  });

  const footY = ly + 10;
  ctx.strokeStyle = dividerColor;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(rx + 48, footY);
  ctx.lineTo(rx + rw - 48, footY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "left";
  ctx.fillStyle = inkPrimary;
  ctx.font = `700 30px ${mono}`;
  ctx.fillText("TOTAL KEAUSAN", rx + 48, footY + 62);

  ctx.textAlign = "right";
  ctx.fillText(`-${totalWearPct.toFixed(1)}%`, rx + rw - 48, footY + 62);

  if (isDemoMode) {
    ctx.textAlign = "center";
    ctx.fillStyle = isTransparent ? "#FBBF24" : "#D97706";
    ctx.font = `700 18px ${mono}`;
    ctx.fillText(DEMO_WATERMARK_LABEL, width / 2, ry + rh - 86);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = inkMuted;
  ctx.font = `600 22px ${mono}`;
  ctx.fillText("TERIMA KASIH SUDAH BERKENDARA", width / 2, ry + rh - 56);
  ctx.shadowBlur = 0;
}

export async function downloadShareCardPNG(
  format: ShareCardFormat,
  vehicle: Vehicle,
  trip: TripLog,
  evaluations: ComponentEvaluation[],
  bikePhotoDataUrl?: string | null,
  isDemoMode = false
): Promise<void> {
  const canvas = document.createElement("canvas");
  await renderShareCardCanvas(
    canvas,
    format,
    vehicle,
    trip,
    evaluations,
    bikePhotoDataUrl,
    isDemoMode
  );
  const link = document.createElement("a");
  const safeName = vehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  link.download = `rawatmotor-${format}-${safeName}-${getTodayISO()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export async function shareOrDownloadPng(
  canvas: HTMLCanvasElement,
  filename: string,
  title: string,
  text: string
): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png")
  );

  if (blob && typeof navigator !== "undefined") {
    const file = new File([blob], filename, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title,
          text,
        });
        return "shared";
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return "cancelled";
        }
      }
    }
  }

  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
  return "downloaded";
}

export async function shareShareCardPNG(
  format: ShareCardFormat,
  vehicle: Vehicle,
  trip: TripLog,
  evaluations: ComponentEvaluation[],
  bikePhotoDataUrl?: string | null,
  isDemoMode = false
): Promise<"shared" | "downloaded" | "cancelled"> {
  const canvas = document.createElement("canvas");
  const safeName = vehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const filename = `rawatmotor-${format}-${safeName}-${getTodayISO()}.png`;
  const title = `RawatMotor · ${vehicle.name}`;
  const text = `Laporan perawatan & perjalanan ${vehicle.name} (${formatNumber(
    vehicle.currentOdometer
  )} km) — RawatMotor`;

  await renderShareCardCanvas(
    canvas,
    format,
    vehicle,
    trip,
    evaluations,
    bikePhotoDataUrl,
    isDemoMode
  );

  return shareOrDownloadPng(canvas, filename, title, text);
}
