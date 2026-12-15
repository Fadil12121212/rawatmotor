import React from "react";

interface BrandLogoProps {
  variant?: "color" | "mono";
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "color",
  showWordmark = true,
  className = "",
}: BrandLogoProps) {
  const gearColor = variant === "mono" ? "#18181B" : "#0F766E";
  const wrenchColor = variant === "mono" ? "#18181B" : "#D97706";

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 36 36"
        className="h-8 w-8 shrink-0"
        role="img"
        aria-label="Logo RawatMotor"
      >
        {/* Mechanical Gear */}
        <path
          d="M18 4.5 L20.4 7.3 L24 6.5 L24.8 10.1 L28.4 10.8 L27.6 14.4 L30.5 16.8 L28.4 19.8 L29.8 23.2 L26.5 24.8 L26.3 28.5 L22.6 28.6 L20.8 31.8 L17.5 30.2 L14.2 31.8 L12.4 28.6 L8.7 28.5 L8.5 24.8 L5.2 23.2 L6.6 19.8 L4.5 16.8 L7.4 14.4 L6.6 10.8 L10.2 10.1 L11 6.5 L14.6 7.3 Z"
          fill="none"
          stroke={gearColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle
          cx="17.5"
          cy="18.2"
          r="6.2"
          fill="none"
          stroke={gearColor}
          strokeWidth="2.2"
        />
        {/* Diagonal Amber Wrench */}
        <path
          d="M10.5 26.5 L24.5 12.5"
          stroke={wrenchColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="25.5" cy="11.5" r="3.4" fill={wrenchColor} />
        <circle
          cx="26.4"
          cy="10.6"
          r="1.4"
          fill={variant === "mono" ? "#FFFFFF" : "var(--bg-card)"}
        />
      </svg>

      {showWordmark && (
        <span
          className={`text-base font-bold tracking-tight ${
            variant === "mono"
              ? "text-[#18181B]"
              : "text-[#18181B] dark:text-white"
          }`}
        >
          RawatMotor
        </span>
      )}
    </div>
  );
}
