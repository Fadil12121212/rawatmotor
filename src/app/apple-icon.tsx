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
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0F766E",
          borderRadius: "38px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: "72px",
            fontWeight: 700,
            color: "#FFFFFF",
            letterSpacing: "-0.06em",
            lineHeight: 1,
          }}
        >
          RM
        </div>
        <div
          style={{
            marginTop: "6px",
            width: "46px",
            height: "4px",
            borderRadius: "9999px",
            backgroundColor: "rgba(255,255,255,0.85)",
            display: "flex",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
