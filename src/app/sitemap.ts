import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://rawatmotor-dusky.vercel.app",
      lastModified: new Date("2026-12-16T00:00:00.000Z"),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
