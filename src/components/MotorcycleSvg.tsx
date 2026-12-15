"use client";

import { getPaintSwatch } from "@/lib/presets";
import { PaintColorId } from "@/types/rawatmotor";

export interface AnatomyHotspot {
  id: string;
  label: string;
  cx: number;
  cy: number;
  color: string;
  active?: boolean;
  dimmed?: boolean;
}

interface MotorcycleSvgProps {
  paintColor?: PaintColorId;
  xray?: boolean;
  showHelmet?: boolean;
  hotspots?: AnatomyHotspot[];
  onSelectHotspot?: (id: string) => void;
  className?: string;
}

export function MotorcycleSvg({
  paintColor,
  xray = false,
  showHelmet = true,
  hotspots = [],
  onSelectHotspot,
  className = "w-full h-auto",
}: MotorcycleSvgProps) {
  const paint = getPaintSwatch(paintColor);

  return (
    <svg
      viewBox="0 0 480 265"
      className={className}
      role="img"
      aria-label="Ilustrasi sepeda motor 3/4 view"
    >
      {/* Ground Contact Shadow */}
      <ellipse
        cx="225"
        cy="228"
        rx="168"
        ry="9"
        fill="currentColor"
        className="text-text-primary/10"
      />
      {showHelmet && (
        <ellipse
          cx="402"
          cy="228"
          rx="32"
          ry="6"
          fill="currentColor"
          className="text-text-primary/10"
        />
      )}

      {/* Rear Wheel (3/4 perspective ellipse-slightly angled look) */}
      <g opacity={xray ? 0.85 : 1}>
        <ellipse
          cx="112"
          cy="176"
          rx="41"
          ry="44"
          fill="none"
          stroke="#27272A"
          strokeWidth="13"
        />
        <ellipse
          cx="112"
          cy="176"
          rx="29"
          ry="31"
          fill="none"
          stroke="#52525B"
          strokeWidth="2.5"
        />
        <path
          d="M 112 145 L 112 207 M 83 176 L 141 176 M 91 154 L 133 198 M 133 154 L 91 198"
          stroke="#71717A"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle
          cx="112"
          cy="176"
          r="14"
          fill="var(--bg-card)"
          stroke="#A1A1AA"
          strokeWidth="2"
        />
        <circle cx="112" cy="176" r="5" fill="#3F3F46" />
      </g>

      {/* Front Wheel (3/4 perspective) */}
      <g opacity={xray ? 0.85 : 1}>
        <ellipse
          cx="332"
          cy="182"
          rx="38"
          ry="43"
          fill="none"
          stroke="#27272A"
          strokeWidth="12"
        />
        <ellipse
          cx="332"
          cy="182"
          rx="27"
          ry="30"
          fill="none"
          stroke="#52525B"
          strokeWidth="2.5"
        />
        <path
          d="M 332 152 L 332 212 M 305 182 L 359 182 M 313 160 L 351 204 M 351 160 L 313 204"
          stroke="#71717A"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Front Brake Disc + Amber Caliper */}
        <circle
          cx="332"
          cy="182"
          r="16"
          fill="var(--bg-card)"
          stroke="#A1A1AA"
          strokeWidth="2.2"
        />
        <path
          d="M 314 175 L 321 167 L 327 173 L 320 181 Z"
          fill="#D97706"
        />
        <circle cx="332" cy="182" r="5" fill="#3F3F46" />
      </g>

      {/* Exhaust Pipe & Muffler */}
      <path
        d="M 212 184 L 146 186 L 78 164 L 84 150 L 152 172 L 212 172 Z"
        fill="#3F3F46"
        opacity={xray ? 0.45 : 0.95}
      />
      <rect
        x="76"
        y="151"
        width="54"
        height="13"
        rx="6"
        transform="rotate(14 76 151)"
        fill="#27272A"
        opacity={xray ? 0.45 : 0.95}
      />

      {/* Swingarm & Rear Suspension Spring */}
      <path
        d="M 112 176 L 194 166"
        stroke="#52525B"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M 124 170 L 142 124"
        stroke="#A1A1AA"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="4 2"
      />

      {/* Front Telescopic Fork & Paint-Matched Front Fender */}
      <path
        d="M 294 82 L 332 182"
        stroke="#71717A"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M 302 100 L 326 164"
        stroke="#D4D4D8"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M 298 142 C 322 128, 358 134, 372 154"
        fill="none"
        stroke={paint.hex}
        strokeWidth="7"
        strokeLinecap="round"
        opacity={xray ? 0.25 : 0.95}
      />

      {/* Internal Frame, Engine, Radiator & CVT (Visible in X-Ray) */}
      <g opacity={xray ? 1 : 0.78}>
        <path
          d="M 142 124 L 214 120 L 292 92 L 274 148 L 198 166 Z"
          fill="none"
          stroke="#71717A"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Engine Block */}
        <rect
          x="192"
          y="132"
          width="62"
          height="40"
          rx="9"
          fill="#27272A"
          stroke="#52525B"
          strokeWidth="2"
        />
        {/* CVT Cover */}
        <ellipse
          cx="178"
          cy="166"
          rx="36"
          ry="14"
          fill="#3F3F46"
          stroke="#71717A"
          strokeWidth="1.8"
        />
        <circle cx="152" cy="166" r="6" fill="#71717A" />
        <circle cx="204" cy="166" r="7" fill="#71717A" />
        {/* Radiator */}
        <rect
          x="266"
          y="124"
          width="15"
          height="32"
          rx="3"
          fill="#52525B"
          stroke="#A1A1AA"
          strokeWidth="1.2"
        />
      </g>

      {/* Paint-Matched 3/4 Modern Matic Bodywork */}
      <g
        opacity={xray ? 0.2 : 0.98}
        className="transition-opacity duration-300"
      >
        {/* Rear & Side Body Panel */}
        <path
          d="M 68 112 C 110 98, 162 104, 206 122 L 242 124 L 272 78 L 322 86 L 310 144 L 258 158 L 150 148 L 80 130 Z"
          fill={paint.hex}
          stroke="rgba(0,0,0,0.14)"
          strokeWidth="1.5"
        />
        {/* Inner Step-Through Floorboard */}
        <path
          d="M 196 146 L 248 152 L 254 162 L 194 156 Z"
          fill="#27272A"
        />
        {/* Sculpted Two-Up Seat */}
        <path
          d="M 88 102 C 128 90, 174 94, 212 112 L 194 122 L 82 112 Z"
          fill="#18181B"
        />
        {/* Front Shield + DRL & Headlamp */}
        <path
          d="M 272 78 L 322 86 L 336 116 L 310 144 L 268 134 Z"
          fill={paint.hex}
          stroke="rgba(0,0,0,0.14)"
          strokeWidth="1.5"
        />
        <path
          d="M 318 96 L 334 106 L 324 124 L 308 116 Z"
          fill="#FEF9C3"
          stroke="#D97706"
          strokeWidth="1.2"
        />
        {/* Visor & Handlebar */}
        <path d="M 284 74 L 306 52 L 318 72 Z" fill="#27272A" opacity="0.82" />
        <path
          d="M 276 74 L 258 60 L 296 58"
          fill="none"
          stroke="#18181B"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Mirrors */}
        <path
          d="M 268 62 L 256 44 M 292 60 L 298 42"
          stroke="#3F3F46"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse cx="253" cy="42" rx="7" ry="4" fill="#18181B" />
        <ellipse cx="300" cy="40" rx="7" ry="4" fill="#18181B" />
        {/* Taillamp */}
        <path d="M 66 114 L 80 112 L 78 122 L 64 122 Z" fill="#EF4444" />
      </g>

      {/* Paint-Matched Helmet beside Front Wheel */}
      {showHelmet && (
        <g opacity={xray ? 0.35 : 0.98}>
          <path
            d="M 378 214 C 378 184, 424 182, 426 212 C 426 221, 418 224, 404 224 C 388 224, 378 221, 378 214 Z"
            fill={paint.hex}
            stroke="rgba(0,0,0,0.15)"
            strokeWidth="1.5"
          />
          {/* Helmet Visor */}
          <path
            d="M 398 194 C 414 194, 424 200, 425 210 L 402 212 C 398 206, 396 200, 398 194 Z"
            fill="#18181B"
          />
          <path
            d="M 380 214 L 424 214"
            stroke="#18181B"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Interactive Status / Anatomy Hotspots */}
      {hotspots.map((spot) => (
        <g
          key={spot.id}
          onClick={() => onSelectHotspot?.(spot.id)}
          className="cursor-pointer"
          opacity={spot.dimmed ? 0.3 : 1}
        >
          {spot.active && (
            <>
              <circle
                cx={spot.cx}
                cy={spot.cy}
                r="19"
                fill={spot.color}
                fillOpacity="0.22"
                className="animate-pulse"
              />
              <circle
                cx={spot.cx}
                cy={spot.cy}
                r="13"
                fill="none"
                stroke={spot.color}
                strokeWidth="2"
              />
            </>
          )}
          <circle
            cx={spot.cx}
            cy={spot.cy}
            r="8.5"
            fill={spot.color}
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
        </g>
      ))}
    </svg>
  );
}
