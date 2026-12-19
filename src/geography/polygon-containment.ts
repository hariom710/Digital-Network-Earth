import { normalizeLongitude, validateLatitude } from "./coordinates.ts";
import type { Bounds, GeographicPolygon, Ring } from "./types.ts";

const EDGE_TOLERANCE = 1e-9;

/** Boundary policy: points exactly on an edge or vertex are treated as outside. */
export function pointInRing(longitude: number, latitude: number, ring: Ring): boolean {
  if (ring.length < 3) return false;
  const lon = normalizeLongitude(longitude);
  const lat = validateLatitude(latitude);
  const unwrapped = unwrapRing(ring);
  let inside = false;
  let onBoundary = false;

  for (const shift of [-360, 0, 360]) {
    const x = lon + shift;
    let localInside = false;
    for (let i = 0, j = unwrapped.length - 1; i < unwrapped.length; j = i, i += 1) {
      const [xi, yi] = unwrapped[i] as [number, number];
      const [xj, yj] = unwrapped[j] as [number, number];
      if (pointOnSegment(x, lat, xi, yi, xj, yj)) onBoundary = true;
      if (yi > lat === yj > lat) continue;
      const intersection = xj + ((lat - yj) / (yi - yj)) * (xi - xj);
      if (x < intersection) localInside = !localInside;
    }
    if (localInside) inside = true;
  }
  return inside && !onBoundary;
}

export function pointInPolygon(
  longitude: number,
  latitude: number,
  polygon: GeographicPolygon,
): boolean {
  if (!pointInRing(longitude, latitude, polygon.exterior)) return false;
  return !polygon.holes.some((hole) => pointInRing(longitude, latitude, hole));
}

export function ringBounds(ring: Ring): Bounds {
  let minLongitude = Infinity;
  let maxLongitude = -Infinity;
  let minLatitude = Infinity;
  let maxLatitude = -Infinity;
  for (const [longitude, latitude] of ring) {
    const lon = normalizeLongitude(longitude);
    minLongitude = Math.min(minLongitude, lon);
    maxLongitude = Math.max(maxLongitude, lon);
    minLatitude = Math.min(minLatitude, validateLatitude(latitude));
    maxLatitude = Math.max(maxLatitude, validateLatitude(latitude));
  }
  return { minLongitude, maxLongitude, minLatitude, maxLatitude };
}

export function validateRing(ring: Ring): void {
  if (ring.length < 4) throw new RangeError("a closed ring requires at least 4 vertices");
  const first = ring[0] as [number, number];
  const last = ring[ring.length - 1] as [number, number];
  if (first[0] !== last[0] || first[1] !== last[1]) throw new RangeError("ring is not closed");
}

export class PolygonIndex {
  private readonly entries: ReadonlyArray<{ polygon: GeographicPolygon; bounds: Bounds }>;

  constructor(polygons: readonly GeographicPolygon[]) {
    this.entries = polygons.map((polygon) => ({ polygon, bounds: ringBounds(polygon.exterior) }));
  }

  get polygonCount(): number {
    return this.entries.length;
  }

  isLand(longitude: number, latitude: number): boolean {
    const lon = normalizeLongitude(longitude);
    const lat = validateLatitude(latitude);
    for (const entry of this.entries) {
      const { bounds, polygon } = entry;
      if (lat < bounds.minLatitude || lat > bounds.maxLatitude) continue;
      if (bounds.minLongitude <= bounds.maxLongitude) {
        if (lon < bounds.minLongitude || lon > bounds.maxLongitude) continue;
      } else if (lon < bounds.minLongitude && lon > bounds.maxLongitude) {
        continue;
      }
      if (pointInPolygon(lon, lat, polygon)) return true;
    }
    return false;
  }
}

/** Unwraps a ring so consecutive longitudes never jump more than 180 degrees. */
function unwrapRing(ring: Ring): ReadonlyArray<readonly [number, number]> {
  const first = ring[0] as [number, number];
  let previous = normalizeLongitude(first[0]);
  const result: Array<readonly [number, number]> = [[previous, first[1]]];
  for (let index = 1; index < ring.length; index += 1) {
    const [rawLongitude, latitude] = ring[index] as [number, number];
    const raw = normalizeLongitude(rawLongitude);
    let delta = raw - previous;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const next = previous + delta;
    result.push([next, latitude]);
    previous = next;
  }
  return result;
}

function pointOnSegment(
  x: number,
  y: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): boolean {
  const cross = (x - x1) * (y2 - y1) - (y - y1) * (x2 - x1);
  if (Math.abs(cross) > EDGE_TOLERANCE) return false;
  const dot = (x - x1) * (x - x2) + (y - y1) * (y - y2);
  return dot <= EDGE_TOLERANCE;
}
