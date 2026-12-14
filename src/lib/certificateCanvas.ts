import {
  formatDateID,
  formatNumber,
  formatRupiah,
  getTodayISO,
} from "@/lib/calculations";
import { VEHICLE_CLASSES } from "@/lib/presets";
import { ComponentEvaluation, Vehicle } from "@/types/rawatmotor";

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 0 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}…`;
}

export function generateMaintenanceCardPNG(
  vehicle: Vehicle,
  evaluations: ComponentEvaluation[],
  healthScore: number
): void {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background Warm Stone (#F5F4F0)
  ctx.fillStyle = "#F5F4F0";
  ctx.fillRect(0, 0, width, height);

  // Outer Frame Border
  ctx.strokeStyle = "#DCD9D0";
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Top Header Band (Deep Studio Teal #0F766E)
  ctx.fillStyle = "#0F766E";
  ctx.fillRect(36, 36, width - 72, 200);

  // Brand Monogram & Title
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(76, 72, 64, 64);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 28px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("RM", 86, 114);

  ctx.font = "bold 34px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("KARTU RIWAYAT PERAWATAN", 160, 104);
  ctx.font = "500 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText(
    `Sertifikat Digital RawatMotor · Diterbitkan ${formatDateID(getTodayISO())}`,
    160,
    134
  );

  // Vehicle Identity Row inside header
  const classLabel =
    VEHICLE_CLASSES.find((c) => c.id === vehicle.vehicleClass)?.label ??
    vehicle.vehicleClass;
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 26px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(truncateText(ctx, vehicle.name, 620), 76, 196);

  ctx.font = "bold 22px 'JetBrains Mono', monospace";
  ctx.fillStyle = "#CCFBF1";
  ctx.textAlign = "right";
  ctx.fillText(`${vehicle.plateNumber} · ${vehicle.year}`, width - 76, 196);
  ctx.textAlign = "left";

  // 3 Summary Stat Cards
  const cardY = 264;
  const cardW = 304;
  const cardH = 124;
  const gap = 24;

  const stats = [
    {
      label: "ODOMETER TERAKHIR",
      value: `${formatNumber(vehicle.currentOdometer)} km`,
      sub: classLabel,
      accent: "#18181B",
    },
    {
      label: "SKOR KESEHATAN",
      value: `${healthScore}%`,
      sub:
        healthScore >= 75
          ? "Kondisi Terawat Baik"
          : healthScore >= 45
          ? "Perlu Servis Berkala"
          : "Butuh Perhatian Segera",
      accent:
        healthScore >= 75
          ? "#059669"
          : healthScore >= 45
          ? "#D97706"
          : "#E11D48",
    },
    {
      label: "TOTAL RIWAYAT SERVIS",
      value: `${vehicle.serviceLogs.length} Catatan`,
      sub: `${evaluations.filter((e) => e.status === "Aman").length}/${
        evaluations.length
      } Komponen Aman`,
      accent: "#0F766E",
    },
  ];

  stats.forEach((st, idx) => {
    const x = 76 + idx * (cardW + gap);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, cardY, cardW, cardH);
    ctx.strokeStyle = "#DCD9D0";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, cardY, cardW, cardH);

    ctx.fillStyle = "#71717A";
    ctx.font = "600 13px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(st.label, x + 20, cardY + 32);

    ctx.fillStyle = st.accent;
    ctx.font = "bold 32px 'JetBrains Mono', monospace";
    ctx.fillText(st.value, x + 20, cardY + 76);

    ctx.fillStyle = "#52525B";
    ctx.font = "500 14px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(truncateText(ctx, st.sub, cardW - 40), x + 20, cardY + 104);
  });

  // Section 1: Status Komponen Utama (top 6 by priority)
  const compSecY = 420;
  ctx.fillStyle = "#18181B";
  ctx.font = "bold 20px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("STATUS KOMPONEN UTAMA", 76, compSecY);

  const sortedEval = [...evaluations]
    .sort((a, b) => b.maxRatio - a.maxRatio)
    .slice(0, 6);

  const rowStartY = compSecY + 20;
  const rowH = 54;
  sortedEval.forEach((ev, idx) => {
    const y = rowStartY + idx * rowH;
    ctx.fillStyle = idx % 2 === 0 ? "#FFFFFF" : "#ECEAE3";
    ctx.fillRect(76, y, width - 152, rowH - 6);
    ctx.strokeStyle = "#DCD9D0";
    ctx.lineWidth = 1;
    ctx.strokeRect(76, y, width - 152, rowH - 6);

    ctx.fillStyle = "#18181B";
    ctx.font = "600 17px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText(truncateText(ctx, ev.component.name, 340), 96, y + 30);

    ctx.fillStyle = "#52525B";
    ctx.font = "500 15px 'JetBrains Mono', monospace";
    ctx.fillText(
      `Terakhir: ${formatNumber(ev.component.lastServiceKm)} km`,
      460,
      y + 30
    );

    const statusColor =
      ev.status === "Aman"
        ? "#059669"
        : ev.status === "Segera Ganti"
        ? "#D97706"
        : "#E11D48";
    ctx.fillStyle = statusColor;
    ctx.font = "bold 16px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${ev.remainingPct}% · ${ev.status}`, width - 96, y + 30);
    ctx.textAlign = "left";
  });

  // Section 2: 5 Catatan Servis Terakhir
  const srvSecY = 785;
  ctx.fillStyle = "#18181B";
  ctx.font = "bold 20px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("5 CATATAN SERVIS TERAKHIR", 76, srvSecY);

  const recentLogs = [...vehicle.serviceLogs]
    .sort((a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer)
    .slice(0, 5);

  if (recentLogs.length === 0) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(76, srvSecY + 20, width - 152, 90);
    ctx.strokeStyle = "#DCD9D0";
    ctx.strokeRect(76, srvSecY + 20, width - 152, 90);
    ctx.fillStyle = "#71717A";
    ctx.font = "500 16px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("Belum ada catatan servis yang direkam.", 96, srvSecY + 72);
  } else {
    recentLogs.forEach((log, idx) => {
      const y = srvSecY + 20 + idx * 84;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(76, y, width - 152, 74);
      ctx.strokeStyle = "#DCD9D0";
      ctx.lineWidth = 1;
      ctx.strokeRect(76, y, width - 152, 74);

      ctx.fillStyle = "#0F766E";
      ctx.font = "bold 15px 'JetBrains Mono', monospace";
      ctx.fillText(
        `${formatDateID(log.date)} · ${formatNumber(log.odometer)} km`,
        96,
        y + 28
      );

      ctx.fillStyle = "#18181B";
      ctx.font = "600 16px 'Plus Jakarta Sans', system-ui, sans-serif";
      const itemSummary = log.items.map((i) => i.componentName).join(", ");
      ctx.fillText(
        truncateText(ctx, `${log.workshop} — ${itemSummary}`, 640),
        96,
        y + 54
      );

      ctx.fillStyle = "#18181B";
      ctx.font = "bold 17px 'JetBrains Mono', monospace";
      ctx.textAlign = "right";
      ctx.fillText(formatRupiah(log.totalCost), width - 96, y + 43);
      ctx.textAlign = "left";
    });
  }

  // Footer
  ctx.fillStyle = "#ECEAE3";
  ctx.fillRect(36, height - 106, width - 72, 70);
  ctx.strokeStyle = "#DCD9D0";
  ctx.beginPath();
  ctx.moveTo(36, height - 106);
  ctx.lineTo(width - 36, height - 106);
  ctx.stroke();

  ctx.fillStyle = "#52525B";
  ctx.font = "500 15px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(
    "Dokumen ini dibuat secara lokal oleh RawatMotor (ekosistem mrfdl) untuk arsip pribadi & transparansi jual-beli.",
    76,
    height - 65
  );

  // Trigger Download
  const link = document.createElement("a");
  const safeName = vehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  link.download = `kartu-rawatmotor-${safeName}-${getTodayISO()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function generateWearReceiptPNG(
  vehicle: Vehicle,
  evaluations: ComponentEvaluation[],
  healthScore: number
): void {
  const sorted = [...evaluations].sort((a, b) => b.maxRatio - a.maxRatio);
  const rowHeight = 42;
  const width = 720;
  const height = Math.max(760, 400 + sorted.length * rowHeight + 170);
  const dpr = 2;

  const canvas = document.createElement("canvas");
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  // Thermal Receipt Paper Background
  ctx.fillStyle = "#F5F4F0";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(32, 32, width - 64, height - 64);
  ctx.strokeStyle = "#DCD9D0";
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, width - 64, height - 64);

  // Header
  ctx.fillStyle = "#0F766E";
  ctx.fillRect(32, 32, width - 64, 10);

  ctx.fillStyle = "#18181B";
  ctx.font = "bold 28px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("RAWATMOTOR · STRUK KEAUSAN", width / 2, 92);

  ctx.fillStyle = "#52525B";
  ctx.font = "500 15px 'JetBrains Mono', monospace";
  ctx.fillText(
    `${vehicle.name} · ${vehicle.plateNumber}`,
    width / 2,
    122
  );
  ctx.fillText(
    `ODOMETER: ${formatNumber(vehicle.currentOdometer)} KM · TGL: ${formatDateID(
      getTodayISO()
    )}`,
    width / 2,
    148
  );

  // Dashed divider
  ctx.strokeStyle = "#DCD9D0";
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(60, 174);
  ctx.lineTo(width - 60, 174);
  ctx.stroke();
  ctx.setLineDash([]);

  // Column headers
  ctx.textAlign = "left";
  ctx.fillStyle = "#71717A";
  ctx.font = "bold 13px 'JetBrains Mono', monospace";
  ctx.fillText("KOMPONEN", 60, 204);
  ctx.textAlign = "right";
  ctx.fillText("SISA UMUR", width - 60, 204);

  // Rows
  sorted.forEach((ev, idx) => {
    const y = 242 + idx * rowHeight;
    ctx.textAlign = "left";
    ctx.fillStyle = "#18181B";
    ctx.font = "500 15px 'JetBrains Mono', monospace";
    ctx.fillText(truncateText(ctx, ev.component.name, 410), 60, y);

    ctx.textAlign = "right";
    ctx.fillStyle =
      ev.status === "Aman"
        ? "#059669"
        : ev.status === "Segera Ganti"
        ? "#D97706"
        : "#E11D48";
    ctx.font = "bold 15px 'JetBrains Mono', monospace";
    const rightText = `${ev.remainingPct}% (${ev.triggerLabel})`;
    ctx.fillText(rightText, width - 60, y);
  });

  // Footer divider
  const footerY = 242 + sorted.length * rowHeight + 16;
  ctx.strokeStyle = "#DCD9D0";
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(60, footerY);
  ctx.lineTo(width - 60, footerY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "left";
  ctx.fillStyle = "#18181B";
  ctx.font = "bold 20px 'JetBrains Mono', monospace";
  ctx.fillText("SKOR KESEHATAN MOTOR", 60, footerY + 46);
  ctx.textAlign = "right";
  ctx.fillStyle =
    healthScore >= 75 ? "#059669" : healthScore >= 45 ? "#D97706" : "#E11D48";
  ctx.fillText(`${healthScore}%`, width - 60, footerY + 46);

  ctx.textAlign = "center";
  ctx.fillStyle = "#71717A";
  ctx.font = "500 13px 'JetBrains Mono', monospace";
  ctx.fillText(
    "rawatmotor · mrfdl — Catat Rutin, Berkendara Tenang",
    width / 2,
    height - 56
  );

  const link = document.createElement("a");
  const safeName = vehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  link.download = `struk-keausan-${safeName}-${getTodayISO()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
