import { describe, expect, it } from "vitest";

import {
  pointInPolygon,
  pointInRing,
  PolygonIndex,
  validateRing,
} from "../../src/geography/polygon-containment.ts";
import type { GeographicPolygon } from "../../src/geography/types.ts";

const square = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10],
  [0, 0],
] as const;

const hole = [
  [3, 3],
  [7, 3],
  [7, 7],
  [3, 7],
  [3, 3],
] as const;

describe("polygon containment", () => {
  it("detects interior and exterior of a simple polygon", () => {
    expect(pointInRing(5, 5, square)).toBe(true);
    expect(pointInRing(15, 5, square)).toBe(false);
    expect(pointInRing(5, -1, square)).toBe(false);
  });

  it("treats boundary points as outside", () => {
    expect(pointInRing(0, 5, square)).toBe(false);
    expect(pointInRing(5, 10, square)).toBe(false);
  });

  it("honors interior holes", () => {
    const polygon: GeographicPolygon = { exterior: square, holes: [hole] };
    expect(pointInPolygon(1, 1, polygon)).toBe(true);
    expect(pointInPolygon(5, 5, polygon)).toBe(false);
  });

  it("handles disconnected islands", () => {
    const island = [
      [20, 20],
      [30, 20],
      [30, 30],
      [20, 30],
      [20, 20],
    ] as const;
    const index = new PolygonIndex([
      { exterior: square, holes: [] },
      { exterior: island, holes: [] },
    ]);
    expect(index.polygonCount).toBe(2);
    expect(index.isLand(5, 5)).toBe(true);
    expect(index.isLand(25, 25)).toBe(true);
    expect(index.isLand(15, 25)).toBe(false);
  });

  it("handles antimeridian-crossing geometry", () => {
    const crossing = [
      [170, -10],
      [-170, -10],
      [-170, 10],
      [170, 10],
      [170, -10],
    ] as const;
    expect(pointInRing(175, 0, crossing)).toBe(true);
    expect(pointInRing(-175, 0, crossing)).toBe(true);
    expect(pointInRing(0, 0, crossing)).toBe(false);
  });

  it("validates closed rings", () => {
    expect(() => validateRing(square)).not.toThrow();
    expect(() => validateRing(square.slice(0, 4))).toThrow(RangeError);
  });
});
