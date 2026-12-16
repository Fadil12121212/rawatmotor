import { ImageResponse } from "next/og";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0F766E",
        }}
      >
        {/* Safe zone ~80% centered (about 330px on 512px canvas) */}
        <svg
          width="328"
          height="328"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M22 24 L26 17 L32 20 L36 14 L42 18 L47 14 L51 20 L57 18 L59 25"
            stroke="#FFFFFF"
            strokeWidth="4.5"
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
    ),
    {
      width: 512,
      height: 512,
    }
  );
}
