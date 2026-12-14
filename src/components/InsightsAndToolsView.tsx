"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  RotateCcw,
  Search,
  Stethoscope,
  Upload,
} from "lucide-react";
import { SYMPTOM_GUIDES } from "@/lib/presets";
import {
  MonthlyExpensePoint,
  formatDateID,
  formatRupiah,
} from "@/lib/calculations";
import { RawatMotorStore } from "@/types/rawatmotor";

interface InsightsAndToolsViewProps {
  monthlyExpenses: MonthlyExpensePoint[];
  store: RawatMotorStore;
  onExportBackup: () => void;
  onImportBackup: (imported: RawatMotorStore) => void;
  onClearSampleOrReset: () => void;
}

export function InsightsAndToolsView({
  monthlyExpenses,
  store,
  onExportBackup,
  onImportBackup,
  onClearSampleOrReset,
}: InsightsAndToolsViewProps) {
  const [symptomQuery, setSymptomQuery] = useState("");
  const [importFeedback, setImportFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxExpense = Math.max(
    100000,
    ...monthlyExpenses.map((m) => Math.max(m.serviceCost, m.fuelCost))
  );

  const totalService6M = monthlyExpenses.reduce(
    (sum, m) => sum + m.serviceCost,
    0
  );
  const totalFuel6M = monthlyExpenses.reduce((sum, m) => sum + m.fuelCost, 0);

  const filteredSymptoms = SYMPTOM_GUIDES.filter((item) => {
    const q = symptomQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.symptom.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.recommendedAction.toLowerCase().includes(q) ||
      item.possibleCauses.some((c) => c.toLowerCase().includes(q))
    );
  });

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RawatMotorStore;
        if (
          !parsed ||
          parsed.version !== 2 ||
          !Array.isArray(parsed.vehicles)
        ) {
          setImportFeedback({
            type: "err",
            text: "Format file cadangan tidak valid atau bukan versi RawatMotor.",
          });
          return;
        }
        onImportBackup(parsed);
        setImportFeedback({
          type: "ok",
          text: `Berhasil memulihkan ${parsed.vehicles.length} data motor.`,
        });
      } catch {
        setImportFeedback({
          type: "err",
          text: "Gagal membaca file JSON. Pastikan file tidak rusak.",
        });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-text-primary">
          Analitik Biaya, Diagnosa & Cadangan Data
        </h1>
        <p className="text-xs text-text-muted">
          Pantau pengeluaran servis vs BBM, cek gejala umum motor, dan kelola
          cadangan data JSON lokal.
        </p>
      </div>

      {/* 6-Month Expense SVG Chart */}
      <section className="rounded-xl border border-border-studio bg-bg-card p-5">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Pengeluaran Bulanan (6 Bulan Terakhir)
            </h2>
            <p className="text-xs text-text-muted">
              Servis:{" "}
              <span className="num-mono font-semibold text-text-primary">
                {formatRupiah(totalService6M)}
              </span>{" "}
              · BBM:{" "}
              <span className="num-mono font-semibold text-text-primary">
                {formatRupiah(totalFuel6M)}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-text-secondary">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#0F766E]" />
              Servis
            </span>
            <span className="inline-flex items-center gap-1.5 text-text-secondary">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#D97706]" />
              BBM
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 600 200"
          className="h-48 w-full overflow-visible"
          role="img"
          aria-label="Grafik perbandingan biaya servis dan BBM 6 bulan terakhir"
        >
          <line
            x1="20"
            y1="160"
            x2="580"
            y2="160"
            stroke="currentColor"
            className="text-border-studio"
            strokeWidth="1"
          />
          {monthlyExpenses.map((m, idx) => {
            const slotW = 560 / monthlyExpenses.length;
            const groupX = 20 + idx * slotW + slotW / 2;
            const barW = 18;
            const srvH =
              m.serviceCost > 0
                ? Math.max(6, (m.serviceCost / (maxExpense * 1.15)) * 125)
                : 2;
            const fuelH =
              m.fuelCost > 0
                ? Math.max(6, (m.fuelCost / (maxExpense * 1.15)) * 125)
                : 2;

            return (
              <g key={m.monthKey}>
                <rect
                  x={groupX - barW - 2}
                  y={160 - srvH}
                  width={barW}
                  height={srvH}
                  rx={4}
                  fill="#0F766E"
                />
                <rect
                  x={groupX + 2}
                  y={160 - fuelH}
                  width={barW}
                  height={fuelH}
                  rx={4}
                  fill="#D97706"
                />
                <text
                  x={groupX}
                  y="180"
                  textAnchor="middle"
                  className="fill-text-secondary text-[11px] font-medium"
                >
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
      </section>

      {/* Symptom Diagnostic Guide */}
      <section className="rounded-xl border border-border-studio bg-bg-card p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-accent" />
            <div>
              <h2 className="text-base font-semibold text-text-primary">
                Panduan Diagnosa Gejala Motor
              </h2>
              <p className="text-xs text-text-muted">
                Referensi cepat gejala umum, kemungkinan penyebab, dan tindakan
                bengkel.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={symptomQuery}
              onChange={(e) => setSymptomQuery(e.target.value)}
              placeholder="Cari gejala (gredek, rem, aki...)"
              className="w-full rounded-lg border border-border-studio bg-bg-main py-1.5 pl-8 pr-3 text-xs text-text-primary outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredSymptoms.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-border-studio bg-bg-main p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-text-primary">
                  {item.symptom}
                </h3>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    item.urgency === "Segera"
                      ? "bg-[#E11D48]/10 text-[#E11D48] dark:text-[#FB7185]"
                      : "bg-[#D97706]/10 text-[#B45309] dark:text-[#FBBF24]"
                  }`}
                >
                  {item.urgency}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-accent">
                {item.category}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-text-secondary">
                {item.possibleCauses.map((cause, i) => (
                  <li key={i}>{cause}</li>
                ))}
              </ul>
              <div className="mt-3 rounded-lg border border-border-studio bg-bg-card px-3 py-2 text-xs text-text-primary">
                <strong className="font-semibold">Tindakan:</strong>{" "}
                {item.recommendedAction}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-xl border border-border-studio bg-bg-card p-5">
        <h2 className="text-base font-semibold text-text-primary">
          Cadangan & Pemulihan Data Lokal
        </h2>
        <p className="mt-1 text-xs text-text-muted">
          Seluruh data tersimpan di peramban Anda ({store.vehicles.length} motor
          terdaftar). Cadangan terakhir:{" "}
          <span className="num-mono font-medium text-text-primary">
            {store.lastBackupAt ? formatDateID(store.lastBackupAt) : "Belum pernah"}
          </span>
          .
        </p>

        {importFeedback && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
              importFeedback.type === "ok"
                ? "border-[#059669]/30 bg-[#059669]/10 text-[#059669] dark:text-[#34D399]"
                : "border-[#E11D48]/30 bg-[#E11D48]/10 text-[#E11D48]"
            }`}
          >
            {importFeedback.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{importFeedback.text}</span>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Download className="h-4 w-4" />
            Unduh Cadangan (.JSON)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-studio bg-bg-main px-4 py-2 text-xs font-semibold text-text-primary hover:bg-bg-secondary"
          >
            <Upload className="h-4 w-4" />
            Pulihkan dari File (.JSON)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileImport}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E11D48]/30 px-4 py-2 text-xs font-semibold text-[#E11D48] hover:bg-[#E11D48]/10"
            >
              <RotateCcw className="h-4 w-4" />
              Mulai dari Kosong / Hapus Semua Data
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-[#E11D48]/40 bg-[#E11D48]/10 px-3 py-1.5">
              <span className="text-xs font-medium text-[#E11D48]">
                Yakin hapus seluruh data?
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearSampleOrReset();
                  setConfirmReset(false);
                }}
                className="rounded bg-[#E11D48] px-2.5 py-1 text-xs font-semibold text-white"
              >
                Ya, Kosongkan
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded border border-border-studio bg-bg-card px-2.5 py-1 text-xs text-text-secondary"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
