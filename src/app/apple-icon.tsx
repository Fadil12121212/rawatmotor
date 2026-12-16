import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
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
          borderRadius: "40px",
        }}
      >
        <svg
          width="148"
          height="148"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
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
          <circle cx="21.5" cy="9.5" r="1.7" fill="#D97706" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
