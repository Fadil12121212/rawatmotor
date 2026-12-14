import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: "108px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: "28px",
            border: "4px solid rgba(255,255,255,0.22)",
            borderRadius: "84px",
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: "196px",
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
            marginTop: "14px",
            width: "120px",
            height: "10px",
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
