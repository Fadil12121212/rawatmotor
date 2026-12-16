"use client";

import React, { useRef, useState } from "react";

interface FormattedNumberInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  className?: string;
  id?: string;
  ariaLabel?: string;
  required?: boolean;
  autoFocus?: boolean;
  showReadableHint?: boolean;
  unitType?: "km" | "rp";
  hintClassName?: string;
  allowEmpty?: boolean;
}

function formatIndonesianInt(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return "0";
  return Math.round(num).toLocaleString("id-ID");
}

export function formatReadableHint(
  value: number,
  unitType?: "km" | "rp"
): string | null {
  if (!unitType || !Number.isFinite(value) || value < 1000) return null;

  if (unitType === "rp") {
    if (value >= 1_000_000) {
      const juta = (value / 1_000_000).toLocaleString("id-ID", {
        maximumFractionDigits: 2,
      });
      return `Rp ${juta} juta`;
    }
    const ribu = (value / 1_000).toLocaleString("id-ID", {
      maximumFractionDigits: 2,
    });
    return `Rp ${ribu} ribu`;
  }

  const ribuKm = (value / 1_000).toLocaleString("id-ID", {
    maximumFractionDigits: 1,
  });
  return `${ribuKm} ribu km`;
}

export function FormattedNumberInput({
  value,
  onChange,
  placeholder,
  className = "",
  id,
  ariaLabel,
  required,
  autoFocus,
  showReadableHint = false,
  unitType,
  hintClassName = "",
  allowEmpty = false,
}: FormattedNumberInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [emptyWhileFocused, setEmptyWhileFocused] = useState(false);

  const displayValue =
    (emptyWhileFocused || (allowEmpty && value <= 0)) && value <= 0
      ? ""
      : formatIndonesianInt(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const selStart = e.target.selectionStart ?? raw.length;
    const digitsBeforeCaret = raw.slice(0, selStart).replace(/\D/g, "").length;
    const allDigits = raw.replace(/\D/g, "");

    if (!allDigits) {
      setEmptyWhileFocused(true);
      onChange(0);
      return;
    }

    setEmptyWhileFocused(false);
    const parsed = parseInt(allDigits, 10);
    const safeVal = Number.isNaN(parsed) ? 0 : parsed;
    onChange(safeVal);

    const formattedNext = formatIndonesianInt(safeVal);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      let seenDigits = 0;
      let nextPos = formattedNext.length;
      for (let i = 0; i < formattedNext.length; i++) {
        if (/\d/.test(formattedNext[i])) {
          seenDigits++;
        }
        if (seenDigits >= digitsBeforeCaret) {
          nextPos = i + 1;
          break;
        }
      }
      if (digitsBeforeCaret === 0) nextPos = 0;
      el.setSelectionRange(nextPos, nextPos);
    });
  };

  const hint = showReadableHint ? formatReadableHint(value, unitType) : null;

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        onBlur={() => setEmptyWhileFocused(false)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        required={required}
        autoFocus={autoFocus}
        className={`font-sans tabular-nums ${className}`}
      />
      {hint && (
        <div
          className={`mt-1 text-[11px] font-medium text-text-muted ${hintClassName}`}
        >
          {hint}
        </div>
      )}
    </div>
  );
}
