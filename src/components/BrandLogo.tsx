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
  const badgeBg = variant === "mono" ? "bg-[#18181B]" : "bg-[#0F766E]";
  const dotColor = variant === "mono" ? "#FFFFFF" : "#D97706";

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${badgeBg}`}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Logo RawatMotor"
        >
          <path
            d="M16 4.5 25 8v7.5c0 5.8-3.8 10.2-9 12-5.2-1.8-9-6.2-9-12V8l9-3.5Z"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M19.2 12.2a3.2 3.2 0 0 0-4.2 3.9l-3.6 3.6a1.3 1.3 0 0 0 1.8 1.8l3.6-3.6a3.2 3.2 0 0 0 3.9-4.2l-1.7 1.7-1.5-1.5 1.7-1.7Z"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="21.5" cy="9.5" r="1.7" fill={dotColor} />
        </svg>
      </div>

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
