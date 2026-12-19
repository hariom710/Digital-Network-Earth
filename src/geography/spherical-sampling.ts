import { cartesianToGeo } from "./coordinates.ts";
import { createSeededRandom } from "./seeded-random.ts";
import type { CartesianVector } from "./types.ts";

export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Equal-area Fibonacci sphere candidates; no latitude-band artifacts or polar clustering. */
export function fibonacciSphereCandidate(index: number, count: number): CartesianVector {
  if (!Number.isInteger(index) || index < 0 || index >= count)
    throw new RangeError("index out of range");
  if (!Number.isInteger(count) || count < 1)
    throw new RangeError("count must be a positive integer");
  const y = 1 - (2 * (index + 0.5)) / count;
  const radial = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GOLDEN_ANGLE * index;
  return { x: Math.cos(theta) * radial, y, z: Math.sin(theta) * radial };
}

/** Rotates candidates around Y by a seed-derived angle, keeping equal-area distribution. */
export function generateCandidates(count: number, seed: number): CartesianVector[] {
  if (!Number.isInteger(count) || count < 1)
    throw new RangeError("count must be a positive integer");
  const random = createSeededRandom(seed);
  const rotation = random() * Math.PI * 2;
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const candidates: CartesianVector[] = new Array(count);
  for (let index = 0; index < count; index += 1) {
    const point = fibonacciSphereCandidate(index, count);
    candidates[index] = {
      x: point.x * cos - point.z * sin,
      y: point.y,
      z: point.x * sin + point.z * cos,
    };
  }
  return candidates;
}

/** Selects at most `limit` accepted points with deterministic even spacing. */
export function limitDeterministically(
  points: readonly CartesianVector[],
  limit: number,
): CartesianVector[] {
  if (!Number.isInteger(limit) || limit < 0)
    throw new RangeError("limit must be a non-negative integer");
  if (points.length <= limit) return [...points];
  const step = points.length / limit;
  const result: CartesianVector[] = new Array(limit);
  for (let index = 0; index < limit; index += 1) {
    result[index] = points[Math.floor(index * step)] as CartesianVector;
  }
  return result;
}

export function toGeoCoordinates(points: readonly CartesianVector[]) {
  return points.map((point) => cartesianToGeo(point));
}
