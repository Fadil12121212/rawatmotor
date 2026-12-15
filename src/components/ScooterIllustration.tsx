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

interface ScooterIllustrationProps {
  paintColor?: PaintColorId;
  xray?: boolean;
  showHelmet?: boolean;
  hotspots?: AnatomyHotspot[];
  onSelectHotspot?: (id: string) => void;
  className?: string;
}

export function ScooterIllustration({
  paintColor,
  xray = false,
  showHelmet = true,
  hotspots = [],
  onSelectHotspot,
  className = "w-full h-auto",
}: ScooterIllustrationProps) {
  const paint = getPaintSwatch(paintColor);

  return (
    <svg
      viewBox="0 0 520 360"
      className={className}
      role="img"
      aria-label="Ilustrasi skuter matic RawatMotor"
    >
      {/* Contact Shadows */}
      <ellipse
        cx="236"
        cy="318"
        rx="168"
        ry="11"
        fill="#000000"
        fillOpacity="0.09"
      />
      {showHelmet && (
        <ellipse
          cx="444"
          cy="318"
          rx="36"
          ry="7"
          fill="#000000"
          fillOpacity="0.09"
        />
      )}

      {/* REAR WHEEL (Tire + 5-spoke Metallic Rim) */}
      <g opacity={xray ? 0.9 : 1}>
        <circle
          cx="126"
          cy="256"
          r="54"
          fill="#27272A"
          stroke="#18181B"
          strokeWidth="2.2"
        />
        <circle
          cx="126"
          cy="256"
          r="35"
          fill="#D4D4D8"
          stroke="#18181B"
          strokeWidth="2"
        />
        <circle
          cx="126"
          cy="256"
          r="29"
          fill="#52525B"
          stroke="#18181B"
          strokeWidth="1.6"
        />
        {/* 5 Metallic Spokes */}
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M 126 256 L 126 226"
            stroke="#D4D4D8"
            strokeWidth="5"
            strokeLinecap="round"
            transform={`rotate(${deg} 126 256)`}
          />
        ))}
        <circle
          cx="126"
          cy="256"
          r="10"
          fill="#D4D4D8"
          stroke="#18181B"
          strokeWidth="2"
        />
      </g>

      {/* FRONT WHEEL (Tire + 5-spoke Metallic Rim + Perforated Disc + Amber Caliper) */}
      <g opacity={xray ? 0.9 : 1}>
        <circle
          cx="356"
          cy="262"
          r="52"
          fill="#27272A"
          stroke="#18181B"
          strokeWidth="2.2"
        />
        <circle
          cx="356"
          cy="262"
          r="34"
          fill="#D4D4D8"
          stroke="#18181B"
          strokeWidth="2"
        />
        <circle
          cx="356"
          cy="262"
          r="28"
          fill="#52525B"
          stroke="#18181B"
          strokeWidth="1.6"
        />
        {[18, 90, 162, 234, 306].map((deg) => (
          <path
            key={deg}
            d="M 356 262 L 356 233"
            stroke="#D4D4D8"
            strokeWidth="5"
            strokeLinecap="round"
            transform={`rotate(${deg} 356 262)`}
          />
        ))}
        {/* Perforated Brake Disc */}
        <circle
          cx="356"
          cy="262"
          r="18"
          fill="#E4E4E7"
          stroke="#18181B"
          strokeWidth="1.8"
        />
        <circle
          cx="356"
          cy="262"
          r="13"
          fill="none"
          stroke="#52525B"
          strokeWidth="1.5"
          strokeDasharray="2 3"
        />
        {/* Amber Brake Caliper */}
        <path
          d="M 335 251 C 338 244, 344 241, 349 245 L 343 258 Z"
          fill="#D97706"
          stroke="#18181B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle
          cx="356"
          cy="262"
          r="7"
          fill="#52525B"
          stroke="#18181B"
          strokeWidth="1.8"
        />
      </g>

      {/* EXHAUST & HEAT SHIELD (Behind/Below Rear) */}
      <g opacity={xray ? 0.45 : 1}>
        <path
          d="M 218 262 C 180 264, 152 256, 128 246 L 80 232 C 74 230, 74 218, 82 216 L 138 228 C 166 236, 194 250, 224 250 Z"
          fill="#27272A"
          stroke="#18181B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 92 222 L 132 232"
          stroke="#71717A"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      {/* REAR SUSPENSION & SILVER CVT BLOCK */}
      <g>
        {/* Rear Shock Absorber */}
        <path
          d="M 140 242 L 156 176"
          stroke="#52525B"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M 142 232 L 154 186"
          stroke="#D4D4D8"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray="3 4"
        />
        {/* Silver CVT Crankcase Block */}
        <path
          d="M 122 254 C 122 238, 148 228, 198 228 C 218 228, 228 238, 226 252 C 224 266, 206 272, 178 272 C 148 272, 122 268, 122 254 Z"
          fill="#D4D4D8"
          stroke="#18181B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 148 246 L 204 246"
          stroke="#52525B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle
          cx="144"
          cy="252"
          r="5"
          fill="#52525B"
          stroke="#18181B"
          strokeWidth="1.5"
        />
        <circle
          cx="206"
          cy="250"
          r="7"
          fill="#52525B"
          stroke="#18181B"
          strokeWidth="1.5"
        />
      </g>

      {/* INTERNAL FRAME & ENGINE (Revealed sharply in X-Ray) */}
      <g opacity={xray ? 1 : 0.72}>
        <path
          d="M 156 176 L 236 184 L 308 118 L 288 214 L 222 238"
          fill="none"
          stroke="#52525B"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="212"
          y="194"
          width="56"
          height="38"
          rx="8"
          fill="#52525B"
          stroke="#18181B"
          strokeWidth="2"
        />
        <rect
          x="278"
          y="174"
          width="16"
          height="38"
          rx="3"
          fill="#71717A"
          stroke="#18181B"
          strokeWidth="1.8"
        />
      </g>

      {/* FRONT TELESCOPIC FORK & PAINT-MATCHED FENDER */}
      <g>
        <path
          d="M 306 108 L 356 262"
          stroke="#52525B"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M 314 134 L 348 238"
          stroke="#D4D4D8"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Front Fender */}
        <path
          d="M 306 206 C 326 184, 368 184, 396 206 C 384 214, 368 206, 352 204 C 334 202, 318 208, 306 206 Z"
          fill={paint.hex}
          stroke="#18181B"
          strokeWidth="2.2"
          strokeLinejoin="round"
          opacity={xray ? 0.28 : 1}
        />
      </g>

      {/* LAYERED PAINT-MATCHED BODYWORK & FAIRING (Smooth Bezier Curves) */}
      <g
        opacity={xray ? 0.22 : 1}
        className="transition-opacity duration-300"
      >
        {/* Rear Grab Rail (Behel) */}
        <path
          d="M 86 146 C 72 146, 68 156, 78 162 L 106 164"
          fill="none"
          stroke="#52525B"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 86 146 C 72 146, 68 156, 78 162 L 106 164"
          fill="none"
          stroke="#18181B"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Main Rear & Side Body Panel */}
        <path
          d="M 86 154 C 122 142, 174 148, 214 176 L 230 226 L 194 226 C 166 208, 120 202, 94 186 C 84 180, 78 166, 86 154 Z"
          fill={paint.hex}
          stroke="#18181B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Highlight on Side Panel */}
        <path
          d="M 96 158 C 132 148, 174 154, 206 176 L 192 184 C 162 168, 126 164, 96 168 Z"
          fill="#FFFFFF"
          fillOpacity="0.16"
        />
        {/* Lower Shadow on Side Panel */}
        <path
          d="M 96 184 C 124 198, 166 204, 196 222 L 226 222 L 220 206 C 182 194, 134 190, 96 184 Z"
          fill="#000000"
          fillOpacity="0.18"
        />

        {/* Stepped Floorboard & Underbelly */}
        <path
          d="M 214 214 L 284 222 L 296 238 L 210 236 Z"
          fill="#27272A"
          stroke="#18181B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Sculpted Two-Level Ergonomic Seat */}
        <path
          d="M 96 148 C 126 132, 168 134, 198 150 C 210 156, 224 164, 232 174 C 214 178, 196 170, 176 162 C 148 152, 118 154, 96 156 Z"
          fill="#27272A"
          stroke="#18181B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Seat Stitching */}
        <path
          d="M 110 148 C 144 138, 178 144, 212 166"
          fill="none"
          stroke="#71717A"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {/* Aggressive Front Shield & Tebeng */}
        <path
          d="M 278 112 C 304 106, 336 112, 354 136 C 360 146, 358 164, 344 184 L 292 222 L 274 218 L 284 156 Z"
          fill={paint.hex}
          stroke="#18181B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Front Shield Highlight */}
        <path
          d="M 284 118 C 306 114, 330 120, 344 138 L 326 150 C 314 136, 298 132, 282 136 Z"
          fill="#FFFFFF"
          fillOpacity="0.16"
        />
        {/* Front Shield Lower Shadow */}
        <path
          d="M 278 214 L 292 218 L 342 182 L 326 172 L 282 198 Z"
          fill="#000000"
          fillOpacity="0.18"
        />

        {/* Angular LED Headlamp + Reflector + Amber Turn Signal */}
        <path
          d="M 328 132 L 354 142 C 356 154, 348 166, 332 170 L 316 156 Z"
          fill="#FEF3C7"
          stroke="#18181B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M 304 150 L 318 156 L 312 168 L 298 162 Z"
          fill="#D97706"
          stroke="#18181B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Dark Visor, Handlebar & Stalked Mirrors */}
        <path
          d="M 286 108 C 296 86, 314 78, 328 84 L 332 108 Z"
          fill="#27272A"
          stroke="#18181B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 262 96 L 292 100 L 316 94"
          fill="none"
          stroke="#18181B"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Left & Right Mirrors */}
        <path
          d="M 274 97 L 258 70 M 306 96 L 316 66"
          stroke="#18181B"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 244 68 C 244 60, 266 58, 268 68 C 268 75, 246 76, 244 68 Z"
          fill="#27272A"
          stroke="#18181B"
          strokeWidth="2"
        />
        <path
          d="M 304 64 C 304 56, 326 54, 328 64 C 328 71, 306 72, 304 64 Z"
          fill="#27272A"
          stroke="#18181B"
          strokeWidth="2"
        />

        {/* Taillamp */}
        <path
          d="M 80 158 L 94 158 L 90 174 L 78 170 Z"
          fill="#E11D48"
          stroke="#18181B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </g>

      {/* PROPORTIONAL OPEN-FACE RETRO HELMET (Paint-Matched) */}
      {showHelmet && (
        <g opacity={xray ? 0.35 : 1}>
          {/* Shell */}
          <path
            d="M 412 296 C 408 264, 434 246, 458 250 C 478 254, 484 274, 480 296 C 476 308, 462 314, 444 314 C 426 314, 414 308, 412 296 Z"
            fill={paint.hex}
            stroke="#18181B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Helmet Highlight */}
          <path
            d="M 424 260 C 438 252, 456 254, 468 264 L 456 270 C 446 264, 434 264, 424 268 Z"
            fill="#FFFFFF"
            fillOpacity="0.2"
          />
          {/* Translucent Bluish Visor */}
          <path
            d="M 442 266 C 462 264, 478 270, 482 284 C 476 292, 458 294, 444 290 C 438 282, 438 272, 442 266 Z"
            fill="#BAE6FD"
            fillOpacity="0.72"
            stroke="#18181B"
            strokeWidth="1.8"
          />
          {/* Black Rubber Rim */}
          <path
            d="M 412 296 C 426 312, 462 314, 480 296"
            fill="none"
            stroke="#18181B"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Chin Strap */}
          <path
            d="M 432 308 L 438 318 L 450 318 L 454 310"
            fill="none"
            stroke="#27272A"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* INTERACTIVE STATUS / ANATOMY PINS */}
      {hotspots.map((spot) => (
        <g
          key={spot.id}
          onClick={() => onSelectHotspot?.(spot.id)}
          className="cursor-pointer"
          opacity={spot.dimmed ? 0.3 : 1}
        >
          {spot.active && (
            <circle
              cx={spot.cx}
              cy={spot.cy}
              r="14"
              fill={spot.color}
              fillOpacity="0.25"
              className="animate-pulse"
            />
          )}
          <circle
            cx={spot.cx}
            cy={spot.cy}
            r="7"
            fill={spot.color}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
        </g>
      ))}
    </svg>
  );
}
