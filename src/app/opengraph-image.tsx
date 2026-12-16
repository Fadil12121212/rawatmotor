import { ImageResponse } from "next/og";

export const alt =
  "RawatMotor — Buku Servis Digital & Inspektor Anatomi Motor Indonesia";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F5F4F0",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          color: "#18181B",
        }}
      >
        {/* Top Brand Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "16px",
                backgroundColor: "#0F766E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="44"
                height="44"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M22 24 L26 17 L32 20 L36 14 L42 18 L47 14 L51 20 L57 18 L59 25"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M18 78 V28 H44 C54 28 60 34 60 43 C60 51 54 57 44 57 H18 M41 57 L58 78"
                  stroke="#FFFFFF"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M40 34 C40 34 46 41 46 45 C46 48.3 43.3 51 40 51 C36.7 51 34 48.3 34 45 C34 41 40 34 40 34 Z"
                  fill="#D97706"
                />
                <path
                  d="M66 78 V34 L77 56 L88 34 V78"
                  stroke="#FFFFFF"
                  strokeWidth="9.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "34px",
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  color: "#18181B",
                }}
              >
                RawatMotor
              </span>
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#52525B",
                }}
              >
                Web App & PWA Offline · oleh mrfdl
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "2px solid #DCD9D0",
              borderRadius: "9999px",
              padding: "10px 22px",
              fontSize: "18px",
              fontWeight: 700,
              color: "#0F766E",
              display: "flex",
            }}
          >
            rawatmotor-dusky.vercel.app
          </div>
        </div>

        {/* Main Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#18181B",
            }}
          >
            Buku Servis Digital &amp; Inspektor Anatomi Motor Indonesia
          </div>
          <div
            style={{
              fontSize: "24px",
              fontWeight: 500,
              lineHeight: 1.4,
              color: "#52525B",
            }}
          >
            Pantau jadwal ganti oli, rem, CVT, ban, dan pajak STNK secara presisi
            tanpa akun &amp; tanpa server.
          </div>
        </div>

        {/* Feature Highlights Strip */}
        <div
          style={{
            display: "flex",
            gap: "16px",
          }}
        >
          {[
            { num: "80 Model", label: "Katalog Motor Indonesia" },
            { num: "42 Sparepart", label: "Pemicu Ganda KM & Bulan" },
            { num: "Mode Bengkel", label: "Checklist & Spek OEM" },
            { num: "7 Format PNG", label: "Struk & Sertifikat Rawat" },
          ].map((item) => (
            <div
              key={item.num}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                backgroundColor: "#FFFFFF",
                border: "2px solid #DCD9D0",
                borderRadius: "18px",
                padding: "18px 20px",
              }}
            >
              <span
                style={{
                  fontSize: "22px",
                  fontWeight: 800,
                  color: "#0F766E",
                }}
              >
                {item.num}
              </span>
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#52525B",
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
