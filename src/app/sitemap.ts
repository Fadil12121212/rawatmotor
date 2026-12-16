import type { MetadataRoute } from "next";
import { getValidBikeModels } from "@/lib/serviceScheduleData";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://rawatmotor-dusky.vercel.app";
  const lastModified = new Date();
  const { valid } = getValidBikeModels();

  return [
    {
      url: base,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/jadwal-servis`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...valid.map((m) => ({
      url: `${base}/jadwal-servis/${m.id}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${base}/panduan`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/privasi`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/sumber`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
