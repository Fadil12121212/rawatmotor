"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallAppButton({
  compact = false,
  iconOnly = false,
}: {
  compact?: boolean;
  iconOnly?: boolean;
}) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone
      ) {
        setIsStandalone(true);
      }
    });

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  if (isStandalone) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowIosGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          iconOnly
            ? "flex h-9 w-9 items-center justify-center rounded-full border border-border-studio bg-bg-main text-text-secondary transition-colors hover:border-accent hover:text-accent"
            : `inline-flex items-center justify-center gap-1.5 rounded-lg border border-border-studio bg-bg-main font-semibold text-text-primary transition-colors hover:border-accent hover:text-accent ${
                compact ? "px-2.5 py-1.5 text-[11px]" : "w-full px-3 py-2 text-xs"
              }`
        }
        aria-label="Pasang Aplikasi"
        title="Pasang Aplikasi (PWA Offline)"
      >
        <Download className="h-4 w-4 text-accent" />
        {!iconOnly && <span>Pasang Aplikasi</span>}
      </button>

      {showIosGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-xl border border-border-studio bg-bg-card p-5 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">
                Pasang RawatMotor ke Layar Utama
              </h3>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="rounded-lg p-1 text-text-muted hover:bg-bg-secondary"
                aria-label="Tutup panduan instalasi"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-text-secondary">
              Agar aplikasi bisa dibuka cepat dan tetap aktif secara offline di
              area bengkel:
            </p>
            <ol className="mt-3 space-y-2 rounded-lg border border-border-studio bg-bg-main p-3 text-xs text-text-primary">
              <li className="flex items-start gap-2">
                <span className="num-mono font-bold text-accent">1.</span>
                <span>
                  Di Safari iOS, ketuk ikon{" "}
                  <strong className="inline-flex items-center gap-1">
                    Bagikan <Share className="inline h-3 w-3" />
                  </strong>{" "}
                  di bilah bawah/atas, atau menu <strong>⋮</strong> di Chrome.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="num-mono font-bold text-accent">2.</span>
                <span>
                  Pilih <strong>Tambah ke Layar Utama</strong> (
                  <em>Add to Home Screen</em>), lalu ketuk{" "}
                  <strong>Tambah</strong>.
                </span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-4 w-full rounded-lg bg-accent py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
