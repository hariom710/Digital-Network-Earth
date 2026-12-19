import { describe, expect, it } from "vitest";

import {
  generateCandidates,
  fibonacciSphereCandidate,
  limitDeterministically,
} from "../../src/geography/spherical-sampling.ts";

describe("spherical sampling", () => {
  it("produces equal-radius candidates", () => {
    for (const index of [0, 1, 99, 999]) {
      const point = fibonacciSphereCandidate(index, 1000);
      expect(Math.hypot(point.x, point.y, point.z)).toBeCloseTo(1, 10);
    }
  });

  it("is deterministic for a seed and differs across seeds", () => {
    expect(generateCandidates(64, 42)).toEqual(generateCandidates(64, 42));
    expect(generateCandidates(64, 42)).not.toEqual(generateCandidates(64, 43));
  });

  it("covers both polar regions without clustering at the equator", () => {
    const points = generateCandidates(2000, 7);
    const north = points.filter((point) => point.y > 0.9).length;
    const south = points.filter((point) => point.y < -0.9).length;
    const equator = points.filter((point) => Math.abs(point.y) < 0.1).length;
    expect(north).toBeGreaterThan(10);
    expect(south).toBeGreaterThan(10);
    expect(equator).toBeLessThan(north + south + 200);
  });

  it("bounds output deterministically", () => {
    const points = generateCandidates(100, 1);
    const limited = limitDeterministically(points, 10);
    expect(limited).toHaveLength(10);
    expect(limited).toEqual(limitDeterministically(points, 10));
    expect(() => limitDeterministically(points, -1)).toThrow(RangeError);
  });
});
