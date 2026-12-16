import type { RoutePoint } from "@/types/rawatmotor";

export interface ParsedGpxRoute {
  routeName: string;
  distanceKm: number;
  routePoints: RoutePoint[];
}

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function computeTotalRouteDistanceKm(points: RoutePoint[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineKm(
      points[i - 1].lat,
      points[i - 1].lon,
      points[i].lat,
      points[i].lon
    );
  }
  return Math.round(total * 10) / 10;
}

export function simplifyRoutePoints(
  points: RoutePoint[],
  maxPoints = 120
): RoutePoint[] {
  if (points.length <= maxPoints) return points;
  const sampled: RoutePoint[] = [];
  const step = (points.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints - 1; i++) {
    sampled.push(points[Math.round(i * step)]);
  }
  sampled.push(points[points.length - 1]);
  return sampled;
}

export function parseGpxText(gpxXml: string): ParsedGpxRoute {
  const rawPoints: RoutePoint[] = [];
  let routeName = "Rute GPX";

  if (typeof DOMParser !== "undefined") {
    const parser = new DOMParser();
    const doc = parser.parseFromString(gpxXml, "text/xml");
    const nameNode =
      doc.querySelector("trk > name") ??
      doc.querySelector("rte > name") ??
      doc.querySelector("metadata > name");
    if (nameNode?.textContent?.trim()) {
      routeName = nameNode.textContent.trim();
    }

    const ptNodes = doc.querySelectorAll("trkpt, rtept");
    ptNodes.forEach((node) => {
      const lat = parseFloat(node.getAttribute("lat") ?? "");
      const lon = parseFloat(node.getAttribute("lon") ?? "");
      if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
        rawPoints.push({ lat, lon });
      }
    });
  } else {
    const nameMatch = gpxXml.match(/<name>([^<]+)<\/name>/i);
    if (nameMatch?.[1]?.trim()) {
      routeName = nameMatch[1].trim();
    }
    const ptRegex = /<(?:trkpt|rtept)\s+[^>]*lat=["']([^"']+)["'][^>]*lon=["']([^"']+)["']/gi;
    let match: RegExpExecArray | null;
    while ((match = ptRegex.exec(gpxXml)) !== null) {
      const lat = parseFloat(match[1]);
      const lon = parseFloat(match[2]);
      if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
        rawPoints.push({ lat, lon });
      }
    }
  }

  if (rawPoints.length < 2) {
    throw new Error("Berkas GPX tidak memiliki minimal 2 titik koordinat.");
  }

  const distanceKm = computeTotalRouteDistanceKm(rawPoints);
  const routePoints = simplifyRoutePoints(rawPoints, 120);

  return {
    routeName,
    distanceKm,
    routePoints,
  };
}
