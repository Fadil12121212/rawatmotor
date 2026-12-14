import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RawatMotor — Utilitas Perawatan Sepeda Motor",
    short_name: "RawatMotor",
    description:
      "Pelacak jadwal servis motor dual-trigger, odometer, efisiensi BBM full-to-full, dan kartu riwayat perawatan.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F4F0",
    theme_color: "#0F766E",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
