"use client";

import { Camera } from "lucide-react";
import { getPaintSwatch } from "@/lib/presets";
import { PaintColorId, VehicleClass } from "@/types/rawatmotor";

interface BikeStageProps {
  vehicleName: string;
  vehicleClass: VehicleClass;
  paintColor?: PaintColorId;
  photoDataUrl?: string | null;
  xray?: boolean;
  onOpenPhotoModal?: () => void;
  className?: string;
}

export function BikeStage({
  vehicleName,
  vehicleClass,
  paintColor,
  photoDataUrl,
  xray = false,
  onOpenPhotoModal,
  className = "max-h-[280px] w-full",
}: BikeStageProps) {
  const paint = getPaintSwatch(paintColor);
  const isSport =
    vehicleClass === "sport-naked" ||
    vehicleClass === "sport-liquid" ||
    vehicleClass === "2-tak";
  const isTrail = vehicleClass === "trail-dual";
  const isVespa = vehicleClass === "matic-europe";
  const isBebek = vehicleClass === "bebek";

  return (
    <div className="relative flex w-full items-center justify-center">
      {photoDataUrl ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={photoDataUrl}
          alt={vehicleName}
          loading={xray ? "lazy" : undefined}
          decoding="async"
          className={`${className} rounded-xl object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.18)] ${
            xray ? "opacity-80 contrast-110" : ""
          }`}
        />
      ) : (
        <>
          <span className="absolute bottom-1 left-1 rounded-full border border-border-studio bg-bg-card/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-text-muted">
            Ilustrasi
          </span>
          <svg
            viewBox="0 0 520 350"
            className={`${className} select-none`}
            role="img"
            aria-label={`Ilustrasi ${vehicleName}`}
          >
          {/* Studio Ground Shadow */}
          <ellipse
            cx="248"
            cy="312"
            rx="168"
            ry="10"
            fill="#000000"
            fillOpacity="0.1"
          />

          {/* Rear Wheel */}
          <g>
            <circle
              cx="132"
              cy="252"
              r="52"
              fill="#27272A"
              stroke="#18181B"
              strokeWidth="2.2"
            />
            <circle
              cx="132"
              cy="252"
              r="34"
              fill="#D4D4D8"
              stroke="#18181B"
              strokeWidth="2"
            />
            <circle
              cx="132"
              cy="252"
              r="28"
              fill="#52525B"
              stroke="#18181B"
              strokeWidth="1.5"
            />
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M 132 252 L 132 224"
                stroke="#D4D4D8"
                strokeWidth="4.8"
                strokeLinecap="round"
                transform={`rotate(${deg} 132 252)`}
              />
            ))}
            <circle
              cx="132"
              cy="252"
              r="9"
              fill="#D4D4D8"
              stroke="#18181B"
              strokeWidth="2"
            />
          </g>

          {/* Front Wheel */}
          <g>
            <circle
              cx="364"
              cy="256"
              r="50"
              fill="#27272A"
              stroke="#18181B"
              strokeWidth="2.2"
            />
            <circle
              cx="364"
              cy="256"
              r="33"
              fill="#D4D4D8"
              stroke="#18181B"
              strokeWidth="2"
            />
            <circle
              cx="364"
              cy="256"
              r="27"
              fill="#52525B"
              stroke="#18181B"
              strokeWidth="1.5"
            />
            {[18, 90, 162, 234, 306].map((deg) => (
              <path
                key={deg}
                d="M 364 256 L 364 228"
                stroke="#D4D4D8"
                strokeWidth="4.8"
                strokeLinecap="round"
                transform={`rotate(${deg} 364 256)`}
              />
            ))}
            <circle
              cx="364"
              cy="256"
              r="17"
              fill="#E4E4E7"
              stroke="#18181B"
              strokeWidth="1.8"
            />
            <path
              d="M 343 246 C 346 239, 352 236, 357 240 L 351 253 Z"
              fill="#D97706"
              stroke="#18181B"
              strokeWidth="1.6"
            />
            <circle
              cx="364"
              cy="256"
              r="7"
              fill="#52525B"
              stroke="#18181B"
              strokeWidth="1.8"
            />
          </g>

          {/* Exhaust */}
          <path
            d="M 224 256 C 186 258, 158 250, 134 240 L 86 226 C 80 224, 80 212, 88 210 L 144 222 C 172 230, 200 244, 230 244 Z"
            fill="#27272A"
            stroke="#18181B"
            strokeWidth="2"
            opacity={xray ? 0.45 : 1}
          />

          {/* Swingarm + CVT / Chain */}
          <path
            d="M 146 238 L 164 172"
            stroke="#52525B"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          {!isSport && !isBebek && !isTrail ? (
            <path
              d="M 128 248 C 128 232, 154 224, 202 224 C 220 224, 230 234, 228 248 C 226 260, 208 266, 180 266 C 152 266, 128 262, 128 248 Z"
              fill="#D4D4D8"
              stroke="#18181B"
              strokeWidth="2"
            />
          ) : (
            <path
              d="M 132 252 L 228 238"
              stroke="#52525B"
              strokeWidth="6"
              strokeDasharray="6 3"
              strokeLinecap="round"
            />
          )}

          {/* Internal Engine & Radiator (Emphasized in X-Ray) */}
          <g opacity={xray ? 1 : 0.72}>
            <path
              d="M 164 172 L 242 180 L 314 114 L 294 208 L 228 232"
              fill="none"
              stroke="#52525B"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
            <rect
              x="218"
              y="188"
              width="56"
              height="38"
              rx="8"
              fill="#52525B"
              stroke="#18181B"
              strokeWidth="2"
            />
            <rect
              x="284"
              y="170"
              width="15"
              height="36"
              rx="3"
              fill="#71717A"
              stroke="#18181B"
              strokeWidth="1.6"
            />
          </g>

          {/* Front Fork & Fender */}
          <path
            d="M 314 104 L 364 256"
            stroke="#52525B"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d="M 314 200 C 334 178, 376 178, 404 200 C 392 208, 376 200, 360 198 C 342 196, 326 202, 314 200 Z"
            fill={paint.hex}
            stroke="#18181B"
            strokeWidth="2.2"
            opacity={xray ? 0.28 : 1}
          />

          {/* Bodywork by Class */}
          <g
            opacity={xray ? 0.22 : 1}
            className="transition-opacity duration-300"
          >
            {isSport || isTrail ? (
              /* Sport / Trail Tank & Fairing Silhouette */
              <>
                <path
                  d={
                    isTrail
                      ? "M 92 144 C 132 140, 178 144, 214 148 L 270 118 C 304 114, 336 126, 356 146 L 322 178 L 258 192 L 208 178 L 112 164 Z"
                      : "M 94 148 C 130 144, 174 152, 212 162 L 268 124 C 296 116, 336 126, 354 152 L 324 204 L 258 212 L 208 184 L 114 174 Z"
                  }
                  fill={paint.hex}
                  stroke="#18181B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M 118 144 C 154 144, 190 150, 220 158 L 202 168 C 174 162, 144 156, 118 156 Z"
                  fill="#27272A"
                  stroke="#18181B"
                  strokeWidth="2"
                />
              </>
            ) : isVespa ? (
              /* Rounded Classic Vespa Silhouette */
              <>
                <path
                  d="M 96 154 C 118 128, 174 134, 208 176 L 234 220 L 188 220 C 148 214, 108 196, 96 154 Z"
                  fill={paint.hex}
                  stroke="#18181B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M 220 208 L 288 214 L 298 230 L 216 230 Z"
                  fill="#27272A"
                  stroke="#18181B"
                  strokeWidth="2"
                />
                <path
                  d="M 284 106 C 314 102, 340 120, 344 166 L 298 216 L 280 212 L 286 146 Z"
                  fill={paint.hex}
                  stroke="#18181B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </>
            ) : (
              /* Matic / Bebek Layered Bodywork */
              <>
                <path
                  d="M 92 148 C 128 136, 180 142, 220 170 L 236 220 L 200 220 C 172 202, 126 196, 100 180 C 90 174, 84 160, 92 148 Z"
                  fill={paint.hex}
                  stroke="#18181B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M 220 208 L 290 216 L 302 232 L 216 230 Z"
                  fill="#27272A"
                  stroke="#18181B"
                  strokeWidth="2"
                />
                <path
                  d="M 102 142 C 132 126, 174 128, 204 144 C 216 150, 230 158, 238 168 C 220 172, 202 164, 182 156 C 154 146, 124 148, 102 150 Z"
                  fill="#27272A"
                  stroke="#18181B"
                  strokeWidth="2.2"
                />
                <path
                  d="M 284 106 C 310 100, 342 106, 360 130 C 366 140, 364 158, 350 178 L 298 216 L 280 212 L 290 150 Z"
                  fill={paint.hex}
                  stroke="#18181B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </>
            )}

            {/* Highlight & Headlamp */}
            <path
              d="M 334 126 L 360 136 C 362 148, 354 160, 338 164 L 322 150 Z"
              fill="#FEF3C7"
              stroke="#18181B"
              strokeWidth="2"
            />
            <path
              d="M 292 102 C 302 80, 320 72, 334 78 L 338 102 Z"
              fill="#27272A"
              stroke="#18181B"
              strokeWidth="2"
            />
            <path
              d="M 268 90 L 298 94 L 322 88"
              fill="none"
              stroke="#18181B"
              strokeWidth="4.8"
              strokeLinecap="round"
            />
            <path
              d="M 86 152 L 100 152 L 96 168 L 84 164 Z"
              fill="#E11D48"
              stroke="#18181B"
              strokeWidth="1.8"
            />
          </g>

          {/* Matching Helmet when no custom photo */}
          {!xray && (
            <g>
              <path
                d="M 418 290 C 414 258, 440 240, 464 244 C 484 248, 490 268, 486 290 C 482 302, 468 308, 450 308 C 432 308, 420 302, 418 290 Z"
                fill={paint.hex}
                stroke="#18181B"
                strokeWidth="2.2"
              />
              <path
                d="M 448 260 C 468 258, 484 264, 488 278 C 482 286, 464 288, 450 284 C 444 276, 444 266, 448 260 Z"
                fill="#BAE6FD"
                fillOpacity="0.72"
                stroke="#18181B"
                strokeWidth="1.8"
              />
              <path
                d="M 418 290 C 432 306, 468 308, 486 290"
                fill="none"
                stroke="#18181B"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          )}
          </svg>
        </>
      )}

      {onOpenPhotoModal && (
        <button
          type="button"
          onClick={onOpenPhotoModal}
          aria-label={photoDataUrl ? "Ganti foto motor" : "Unggah foto motor"}
          className="absolute bottom-1 right-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border-studio bg-bg-card/95 px-3 py-1.5 text-[11px] font-semibold text-text-primary shadow-sm backdrop-blur-sm transition-colors hover:border-accent hover:text-accent md:min-h-0"
        >
          <Camera className="h-3.5 w-3.5 text-accent" />
          <span>{photoDataUrl ? "Ganti Foto" : "+ Foto Motor"}</span>
        </button>
      )}
    </div>
  );
}
