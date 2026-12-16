import {
  calculateHealthSummary,
  formatDateID,
  formatNumber,
  formatRupiah,
  getTodayISO,
  sortEvaluationsForDisplay,
} from "@/lib/calculations";
import { getPaintSwatch } from "@/lib/presets";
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

export function renderShareCardCanvas(
  canvas: HTMLCanvasElement,
  format: ShareCardFormat,
  vehicle: Vehicle,
  trip: TripLog,
  evaluations: ComponentEvaluation[],
  bikePhotoDataUrl?: string | null
): void {
  const width = 1080;
  const height =
    format === "with-backdrop"
      ? 1920
      : format === "wear-receipt" || format === "transparent-wear-receipt"
      ? 1380
      : format === "sertifikat-rawat"
      ? 1350
      : 1080;

  const dpr = 2;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  const drawContent = (photoImg: HTMLImageElement | null) => {
    ctx.clearRect(0, 0, width, height);

  const paint = getPaintSwatch(vehicle.paintColor);
  const receiptNo = trip.id.slice(-6).toUpperCase().padStart(6, "4");
  const { lines, totalWearPct } = computeTripWearLines(
    trip.distanceKm,
    evaluations
  );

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

    // Accent strip
    ctx.fillStyle = paint.hex;
    ctx.fillRect(cardX + 48, cardY + 54, 72, 12);

    ctx.fillStyle = "#0F766E";
    ctx.font = "800 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("RAWATMOTOR", cardX + 48, cardY + 114);

    ctx.fillStyle = "#18181B";
    ctx.font = "800 44px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(vehicle.name.slice(0, 26), cardX + 48, cardY + 186);

    ctx.fillStyle = "#52525B";
    ctx.font = "600 24px 'JetBrains Mono', monospace";
    ctx.fillText(
      `${trip.title} · ${formatDateID(trip.date)}`,
      cardX + 48,
      cardY + 232
    );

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

    // 3 Stat blocks
    const stats = [
      { label: "JARAK TEMPUH", val: `${formatNumber(trip.distanceKm, 1)} km` },
      { label: "DURASI", val: `${trip.durationMinutes} mnt` },
      { label: "KECEPATAN RATA-RATA", val: `${trip.avgSpeedKmh} km/j` },
    ];
    stats.forEach((s, idx) => {
      const sy = cardY + 300 + idx * 140;
      ctx.fillStyle = "#F5F4F0";
      ctx.beginPath();
      ctx.roundRect(cardX + 48, sy, cardW - 96, 114, 20);
      ctx.fill();

      ctx.fillStyle = "#71717A";
      ctx.font = "700 18px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(s.label, cardX + 76, sy + 42);

      ctx.fillStyle = "#18181B";
      ctx.font = "700 40px 'JetBrains Mono', monospace";
      ctx.fillText(s.val, cardX + 76, sy + 90);
    });

    ctx.fillStyle = "#71717A";
    ctx.font = "500 20px 'JetBrains Mono', monospace";
    ctx.fillText(
      `ODOMETER: ${formatNumber(trip.endOdometer)} KM · ${vehicle.plateNumber}`,
      cardX + 48,
      cardY + cardH - 54
    );
    return;
  }

  // 3. TRANSPARENT STICKER
  if (format === "transparent-sticker") {
    const sx = 90;
    const sy = 260;
    const sw = width - 180;
    const sh = 560;

    ctx.fillStyle = "rgba(24, 24, 27, 0.88)";
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 36);
    ctx.fill();

    ctx.strokeStyle = paint.hex;
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("RAWATMOTOR · TRIP STICKER", sx + 48, sy + 76);

    ctx.fillStyle = "#A1A1AA";
    ctx.font = "600 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(
      `${vehicle.name} · ${formatDateID(trip.date)}`,
      sx + 48,
      sy + 120
    );

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 96px 'JetBrains Mono', monospace";
    ctx.fillText(`${formatNumber(trip.distanceKm, 1)} KM`, sx + 48, sy + 270);

    ctx.fillStyle = "#34D399";
    ctx.font = "700 32px 'JetBrains Mono', monospace";
    ctx.fillText(
      `${trip.durationMinutes} MENIT  ·  ${trip.avgSpeedKmh} KM/J`,
      sx + 48,
      sy + 350
    );

    ctx.fillStyle = "#D4D4D8";
    ctx.font = "500 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`Rute: ${trip.title}`, sx + 48, sy + 460);
    return;
  }

  // 4. ROUTE DECAL (Transparent Large Typography + Real GPS Polyline)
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

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 132px 'JetBrains Mono', monospace";
    ctx.fillText(`${formatNumber(trip.distanceKm, 1)} KM`, 72, 500);

    ctx.font = "800 44px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(
      (trip.routeName || trip.title || vehicle.name).toUpperCase().slice(0, 28),
      72,
      580
    );

    ctx.font = "600 32px 'JetBrains Mono', monospace";
    ctx.fillText(
      `${vehicle.name.toUpperCase()} · ${formatDateID(trip.date).toUpperCase()} · ${trip.avgSpeedKmh} KM/J`,
      72,
      640
    );

    ctx.font = "700 24px 'JetBrains Mono', monospace";
    ctx.fillText("RAWATMOTOR · MRFDL", 72, 705);
    ctx.shadowBlur = 0;
    return;
  }

  // 7. SERTIFIKAT RIWAYAT RAWAT (1080x1350 Warm Stone)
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

    // Top accent bar
    ctx.fillStyle = paint.hex;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, 16, [32, 32, 0, 0]);
    ctx.fill();

    // Header
    ctx.fillStyle = "#0F766E";
    ctx.font = "800 22px 'JetBrains Mono', monospace";
    ctx.textAlign = "left";
    ctx.fillText("RAWATMOTOR · SERTIFIKAT RIWAYAT RAWAT", cx + 48, cy + 72);

    ctx.fillStyle = "#71717A";
    ctx.font = "600 20px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText(
      `NO. CERT-${receiptNo} · ${formatDateID(getTodayISO()).toUpperCase()}`,
      cx + cw - 48,
      cy + 72
    );

    // Divider
    ctx.strokeStyle = "#ECEAE3";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 48, cy + 98);
    ctx.lineTo(cx + cw - 48, cy + 98);
    ctx.stroke();

    // Vehicle Hero Section (Photo + Identity + Score)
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
      ctx.font = "800 36px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("RM", photoBoxX + 170, photoBoxY + 122);
      ctx.fillStyle = "#71717A";
      ctx.font = "600 16px 'JetBrains Mono', monospace";
      ctx.fillText(vehicle.plateNumber, photoBoxX + 170, photoBoxY + 195);
    }

    const infoX = photoBoxX + photoBoxW + 36;
    ctx.textAlign = "left";
    ctx.fillStyle = "#18181B";
    ctx.font = "800 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(vehicle.name.slice(0, 28), infoX, photoBoxY + 42);

    ctx.fillStyle = "#52525B";
    ctx.font = "600 20px 'JetBrains Mono', monospace";
    ctx.fillText(
      `${vehicle.plateNumber} · TAHUN ${vehicle.year}`,
      infoX,
      photoBoxY + 78
    );

    ctx.fillStyle = "#71717A";
    ctx.font = "700 16px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("ODOMETER TERAKHIR", infoX, photoBoxY + 126);

    ctx.fillStyle = "#18181B";
    ctx.font = "800 44px 'JetBrains Mono', monospace";
    ctx.fillText(
      `${formatNumber(vehicle.currentOdometer)} km`,
      infoX,
      photoBoxY + 172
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
    ctx.font = "700 19px 'JetBrains Mono', monospace";
    const badgeW = Math.max(290, Math.ceil(ctx.measureText(badgeText).width) + 36);
    ctx.fillStyle = verdictColor;
    ctx.beginPath();
    ctx.roundRect(infoX, photoBoxY + 192, badgeW, 46, 12);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(badgeText, infoX + 18, photoBoxY + 222);

    // OEM Specs Strip
    let cursorY = photoBoxY + photoBoxH + 34;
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
        ctx.font = "700 15px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(sc.label, sx, cursorY + 38);
        ctx.fillStyle = "#18181B";
        ctx.font = "700 19px 'JetBrains Mono', monospace";
        ctx.fillText(sc.val.slice(0, 24), sx, cursorY + 74);
      });
      cursorY += 140;
    }

    // Top 4 Component Conditions
    ctx.textAlign = "left";
    ctx.fillStyle = "#18181B";
    ctx.font = "800 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("KONDISI KOMPONEN UTAMA", cx + 48, cursorY + 8);
    cursorY += 28;

    const topComps = sortEvaluationsForDisplay(evaluations).slice(0, 4);
    topComps.forEach((ev, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = cx + 48 + col * 442;
      const by = cursorY + row * 74;
      ctx.fillStyle = "#FAFAF8";
      ctx.beginPath();
      ctx.roundRect(bx, by, 424, 60, 12);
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
      ctx.arc(bx + 22, by + 30, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#18181B";
      ctx.font = "700 20px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(ev.component.name.slice(0, 22), bx + 42, by + 37);

      ctx.fillStyle = dotColor;
      ctx.font =
        ev.status === "Belum dicatat"
          ? "600 15px 'Plus Jakarta Sans', sans-serif"
          : "700 20px 'JetBrains Mono', monospace";
      ctx.textAlign = "right";
      ctx.fillText(
        ev.status === "Belum dicatat" ? "Belum dicatat" : `${ev.remainingPct}%`,
        bx + 404,
        by + 37
      );
    });

    cursorY += 174;

    // Recent Service Logs (up to 4)
    ctx.textAlign = "left";
    ctx.fillStyle = "#18181B";
    ctx.font = "800 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("RIWAYAT SERVIS TERAKHIR", cx + 48, cursorY);
    cursorY += 24;

    const recentServices = [...(vehicle.serviceLogs ?? [])]
      .sort(
        (a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer
      )
      .slice(0, 4);

    if (recentServices.length === 0) {
      ctx.fillStyle = "#71717A";
      ctx.font = "500 20px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("Belum ada riwayat servis tercatat.", cx + 48, cursorY + 34);
    } else {
      recentServices.forEach((srv, idx) => {
        const sy = cursorY + idx * 82;
        ctx.fillStyle = idx % 2 === 0 ? "#FAFAF8" : "#FFFFFF";
        ctx.beginPath();
        ctx.roundRect(cx + 48, sy, cw - 96, 70, 12);
        ctx.fill();
        ctx.strokeStyle = "#ECEAE3";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = "#18181B";
        ctx.font = "700 20px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(
          srv.items.map((i) => i.componentName).join(", ").slice(0, 42),
          cx + 68,
          sy + 30
        );

        ctx.fillStyle = "#71717A";
        ctx.font = "500 16px 'JetBrains Mono', monospace";
        const verifiedTag =
          srv.mechanicVerified && srv.workshopSessionCode
            ? ` · Terverifikasi Mode Bengkel · Kode Sesi #${srv.workshopSessionCode}`
            : "";
        ctx.fillText(
          `${formatDateID(srv.date)} · ${formatNumber(srv.odometer)} km · ${
            srv.workshop || "Bengkel"
          }${verifiedTag}`.slice(0, 68),
          cx + 68,
          sy + 56
        );

        ctx.textAlign = "right";
        ctx.fillStyle = "#0F766E";
        ctx.font = "700 20px 'JetBrains Mono', monospace";
        ctx.fillText(formatRupiah(srv.totalCost), cx + cw - 68, sy + 36);
        if (srv.mechanicVerified && srv.workshopSessionCode) {
          ctx.fillStyle = "#059669";
          ctx.font = "700 13px 'JetBrains Mono', monospace";
          ctx.fillText(`#${srv.workshopSessionCode}`, cx + cw - 68, sy + 56);
        }
      });
    }

    // Footer
    ctx.textAlign = "left";
    ctx.fillStyle = "#71717A";
    ctx.font = "600 18px 'JetBrains Mono', monospace";
    ctx.fillText(
      "DOKUMEN INSPEKSI MANDIRI · RAWATMOTOR · MRFDL",
      cx + 48,
      cy + ch - 40
    );
    ctx.textAlign = "right";
    ctx.fillStyle = "#0F766E";
    ctx.fillText("VERIFIED LOCAL LOG", cx + cw - 48, cy + ch - 40);
    return;
  }

  // 5 & 6. WEAR RECEIPT (Paper or Transparent)
  const isTransparent = format === "transparent-wear-receipt";
  const rx = 120;
  const ry = 90;
  const rw = width - 240;
  const rh = height - 180;

  if (!isTransparent) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(rx, ry, rw, rh);

    // Top torn edge
    ctx.fillStyle = "#FFFFFF";
    drawTornEdge(ctx, rx, ry, rw, 24, 14, true);
    ctx.fill();

    // Bottom torn edge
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

  // Monochrome Gear + Wrench Logo in Receipt Header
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
  ctx.font = "800 42px 'JetBrains Mono', monospace";
  ctx.fillText("RAWATMOTOR", width / 2 + 22, ry + 86);

  ctx.fillStyle = inkMuted;
  ctx.font = "600 22px 'JetBrains Mono', monospace";
  ctx.fillText(`STRUK KEAUSAN · NO. ${receiptNo}`, width / 2, ry + 128);
  ctx.fillText(
    `${vehicle.name.toUpperCase()} · ${formatDateID(trip.date).toUpperCase()}`,
    width / 2,
    ry + 162
  );
  ctx.fillText(
    `TRIP: ${formatNumber(trip.distanceKm, 1)} KM (${trip.durationMinutes} MNT)`,
    width / 2,
    ry + 196
  );

  // Dashed line
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(rx + 48, ry + 232);
  ctx.lineTo(rx + rw - 48, ry + 232);
  ctx.stroke();
  ctx.setLineDash([]);

  // Component wear rows
  lines.forEach((line, idx) => {
    const ly = ry + 296 + idx * 78;
    ctx.textAlign = "left";
    ctx.fillStyle = inkPrimary;
    ctx.font = "600 26px 'JetBrains Mono', monospace";
    ctx.fillText(line.name.toUpperCase().slice(0, 24), rx + 48, ly);

    ctx.textAlign = "right";
    ctx.fillStyle = isTransparent ? "#FBBF24" : "#E11D48";
    ctx.font = "700 26px 'JetBrains Mono', monospace";
    ctx.fillText(`-${line.wearPct.toFixed(1)}%`, rx + rw - 48, ly);
  });

  // Footer dashed line
  const footY = ry + 296 + lines.length * 78 + 20;
  ctx.strokeStyle = dividerColor;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(rx + 48, footY);
  ctx.lineTo(rx + rw - 48, footY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "left";
  ctx.fillStyle = inkPrimary;
  ctx.font = "800 30px 'JetBrains Mono', monospace";
  ctx.fillText("TOTAL KEAUSAN", rx + 48, footY + 62);

  ctx.textAlign = "right";
  ctx.fillText(`-${totalWearPct.toFixed(1)}%`, rx + rw - 48, footY + 62);

  ctx.textAlign = "center";
  ctx.fillStyle = inkMuted;
  ctx.font = "600 22px 'JetBrains Mono', monospace";
  ctx.fillText("TERIMA KASIH SUDAH BERKENDARA", width / 2, ry + rh - 64);
  ctx.shadowBlur = 0;
  };

  if (
    bikePhotoDataUrl &&
    (format === "card-only" ||
      format === "with-backdrop" ||
      format === "sertifikat-rawat")
  ) {
    const img = new Image();
    img.onload = () => drawContent(img);
    img.onerror = () => drawContent(null);
    img.src = bikePhotoDataUrl;
  } else {
    drawContent(null);
  }
}

export function downloadShareCardPNG(
  format: ShareCardFormat,
  vehicle: Vehicle,
  trip: TripLog,
  evaluations: ComponentEvaluation[],
  bikePhotoDataUrl?: string | null
): void {
  const canvas = document.createElement("canvas");
  const triggerDownload = () => {
    const link = document.createElement("a");
    const safeName = vehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    link.download = `rawatmotor-${format}-${safeName}-${getTodayISO()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (
    bikePhotoDataUrl &&
    (format === "card-only" ||
      format === "with-backdrop" ||
      format === "sertifikat-rawat")
  ) {
    renderShareCardCanvas(
      canvas,
      format,
      vehicle,
      trip,
      evaluations,
      bikePhotoDataUrl
    );
    setTimeout(triggerDownload, 120);
  } else {
    renderShareCardCanvas(canvas, format, vehicle, trip, evaluations);
    triggerDownload();
  }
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
  bikePhotoDataUrl?: string | null
): Promise<"shared" | "downloaded" | "cancelled"> {
  const canvas = document.createElement("canvas");
  const safeName = vehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const filename = `rawatmotor-${format}-${safeName}-${getTodayISO()}.png`;
  const title = `RawatMotor · ${vehicle.name}`;
  const text = `Laporan perawatan & perjalanan ${vehicle.name} (${formatNumber(
    vehicle.currentOdometer
  )} km) — RawatMotor`;

  const needsPhoto =
    Boolean(bikePhotoDataUrl) &&
    (format === "card-only" ||
      format === "with-backdrop" ||
      format === "sertifikat-rawat");

  renderShareCardCanvas(
    canvas,
    format,
    vehicle,
    trip,
    evaluations,
    needsPhoto ? bikePhotoDataUrl : undefined
  );

  if (needsPhoto) {
    await new Promise((r) => setTimeout(r, 140));
  }

  return shareOrDownloadPng(canvas, filename, title, text);
}
