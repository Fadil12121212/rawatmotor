"use client";

import { useRef, useState } from "react";
import { Camera, Sparkles, Trash2, Upload, X } from "lucide-react";
import { PAINT_SWATCHES } from "@/lib/presets";
import { PaintColorId } from "@/types/rawatmotor";

interface PhotoUploadModalProps {
  open: boolean;
  onClose: () => void;
  existingPhoto: string | null;
  onSavePhoto: (dataUrl: string, detectedPaint?: PaintColorId) => void;
  onDeletePhoto: () => void;
}

function closestPaintId(r: number, g: number, b: number): PaintColorId {
  let bestId: PaintColorId = "teal";
  let bestDist = Infinity;

  for (const sw of PAINT_SWATCHES) {
    const hex = sw.hex.replace("#", "");
    const sr = parseInt(hex.slice(0, 2), 16);
    const sg = parseInt(hex.slice(2, 4), 16);
    const sb = parseInt(hex.slice(4, 6), 16);
    const dist = (r - sr) ** 2 + (g - sg) ** 2 + (b - sb) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      bestId = sw.id;
    }
  }
  return bestId;
}

async function processBikePhoto(
  file: File,
  removeBg: boolean
): Promise<{ dataUrl: string; detectedPaint: PaintColorId }> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 920;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { dataUrl: "", detectedPaint: "teal" };
  }

  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Sample average edge color from 4 corners for fast studio background segmentation
  if (removeBg && w > 20 && h > 20) {
    const corners = [
      0,
      (w - 1) * 4,
      (h - 1) * w * 4,
      ((h - 1) * w + (w - 1)) * 4,
    ];
    let bgR = 0;
    let bgG = 0;
    let bgB = 0;
    for (const idx of corners) {
      bgR += data[idx];
      bgG += data[idx + 1];
      bgB += data[idx + 2];
    }
    bgR /= 4;
    bgG /= 4;
    bgB /= 4;

    const threshold = 44;
    const feather = 18;
    for (let i = 0; i < data.length; i += 4) {
      const dr = data[i] - bgR;
      const dg = data[i + 1] - bgG;
      const db = data[i + 2] - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist < threshold) {
        data[i + 3] = 0;
      } else if (dist < threshold + feather) {
        const alphaScale = (dist - threshold) / feather;
        data[i + 3] = Math.round(data[i + 3] * alphaScale);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // Auto Paint Match: extract dominant chromatic color ignoring transparent, near-white, and near-black pixels
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let count = 0;

  for (let i = 0; i < data.length; i += 16) {
    const a = data[i + 3];
    if (a < 120) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const brightness = (r + g + b) / 3;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const saturation = maxC - minC;

    // Ignore pure white background and dark black tires
    if (brightness > 230 || brightness < 35) continue;
    if (saturation < 18 && brightness > 180) continue;

    sumR += r;
    sumG += g;
    sumB += b;
    count++;
  }

  const detectedPaint =
    count > 10
      ? closestPaintId(sumR / count, sumG / count, sumB / count)
      : "teal";

  const dataUrl = canvas.toDataURL("image/webp", 0.86);
  return { dataUrl, detectedPaint };
}

export function PhotoUploadModal({
  open,
  onClose,
  existingPhoto,
  onSavePhoto,
  onDeletePhoto,
}: PhotoUploadModalProps) {
  const [removeBg, setRemoveBg] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(existingPhoto);
  const [detectedPaint, setDetectedPaint] = useState<PaintColorId | undefined>(
    undefined
  );
  const [processing, setProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const runProcessing = async (file: File, bgToggle: boolean) => {
    setProcessing(true);
    try {
      const result = await processBikePhoto(file, bgToggle);
      if (result.dataUrl) {
        setPreviewUrl(result.dataUrl);
        setDetectedPaint(result.detectedPaint);
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    void runProcessing(file, removeBg);
  };

  const handleToggleRemoveBg = (checked: boolean) => {
    setRemoveBg(checked);
    if (selectedFile) {
      void runProcessing(selectedFile, checked);
    }
  };

  const handleSave = () => {
    if (!previewUrl) return;
    onSavePhoto(previewUrl, detectedPaint);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-border-studio bg-bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border-studio px-5 py-4">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-bold text-text-primary">
              Foto Motor &amp; Auto Paint Match
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-text-muted hover:bg-bg-secondary md:h-auto md:w-auto md:p-1"
            aria-label="Tutup modal foto"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* Preview Stage */}
          <div className="flex h-52 items-center justify-center overflow-hidden rounded-xl border border-border-studio bg-bg-main p-3">
            {processing ? (
              <span className="text-xs font-medium text-text-muted">
                Memproses foto...
              </span>
            ) : previewUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewUrl}
                alt="Pratinjau foto motor"
                className="max-h-full max-w-full rounded-lg object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.18)]"
              />
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center gap-2 text-xs font-medium text-text-muted hover:text-accent"
              >
                <Upload className="h-6 w-6" />
                <span>Pilih foto motor dari galeri / kamera</span>
              </button>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Controls */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-border-studio bg-bg-main px-3.5 py-2.5">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-text-primary">
              <input
                type="checkbox"
                checked={removeBg}
                onChange={(e) => handleToggleRemoveBg(e.target.checked)}
                className="accent-accent"
              />
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <span>Hapus Latar Otomatis</span>
            </label>

            {detectedPaint && (
              <span className="text-[11px] font-semibold text-accent">
                Paint Match:{" "}
                {PAINT_SWATCHES.find((p) => p.id === detectedPaint)?.label}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-studio pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="rounded-lg border border-border-studio bg-bg-main px-3 py-1.5 text-xs font-semibold text-text-primary hover:border-accent"
              >
                {previewUrl ? "Ganti Foto" : "Pilih Foto"}
              </button>
              {existingPhoto && (
                <button
                  type="button"
                  onClick={() => {
                    onDeletePhoto();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E11D48]/30 px-3 py-1.5 text-xs font-semibold text-[#E11D48] hover:bg-[#E11D48]/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={!previewUrl || processing}
              onClick={handleSave}
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              Simpan Foto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
