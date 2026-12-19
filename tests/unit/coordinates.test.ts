import { describe, expect, it } from "vitest";

import {
  angularDistance,
  cartesianToGeo,
  degreesToRadians,
  geoToCartesian,
  normalizeLongitude,
  radiansToDegrees,
  validateAltitude,
  validateLatitude,
  validateRadius,
} from "../../src/geography/coordinates.ts";

describe("coordinate utilities", () => {
  it("maps equator and prime meridian to +X", () => {
    const point = geoToCartesian(0, 0);
    expect(point.x).toBeCloseTo(1, 6);
    expect(point.y).toBeCloseTo(0, 6);
    expect(point.z).toBeCloseTo(0, 6);
  });

  it("maps poles to +/-Y", () => {
    expect(geoToCartesian(90, 0).y).toBeCloseTo(1, 6);
    expect(geoToCartesian(-90, 0).y).toBeCloseTo(-1, 6);
  });

  it("maps east longitude toward +Z", () => {
    const point = geoToCartesian(0, 90);
    expect(point.x).toBeCloseTo(0, 6);
    expect(point.z).toBeCloseTo(1, 6);
  });

  it("normalizes longitude and handles wrapping", () => {
    expect(normalizeLongitude(0)).toBe(0);
    expect(normalizeLongitude(180)).toBe(-180);
    expect(normalizeLongitude(-180)).toBe(-180);
    expect(normalizeLongitude(181)).toBe(-179);
    expect(normalizeLongitude(-181)).toBe(179);
    expect(normalizeLongitude(540)).toBe(-180);
  });

  it("round-trips geographic coordinates", () => {
    for (const [latitude, longitude] of [
      [0, 0],
      [51.5, -0.1278],
      [-33.8688, 151.2093],
      [89, 179],
      [-89, -179],
    ] as const) {
      const result = cartesianToGeo(geoToCartesian(latitude, longitude));
      expect(result.latitude).toBeCloseTo(latitude, 5);
      expect(result.longitude).toBeCloseTo(longitude, 5);
    }
  });

  it("converts degrees and radians", () => {
    expect(degreesToRadians(180)).toBeCloseTo(Math.PI, 10);
    expect(radiansToDegrees(Math.PI)).toBeCloseTo(180, 10);
  });

  it("computes angular distance", () => {
    expect(angularDistance(geoToCartesian(0, 0), geoToCartesian(0, 90))).toBeCloseTo(
      Math.PI / 2,
      6,
    );
    expect(angularDistance(geoToCartesian(0, 0), geoToCartesian(0, 0))).toBeCloseTo(0, 6);
  });

  it("validates latitude, radius, altitude and finite input", () => {
    expect(validateLatitude(-90)).toBe(-90);
    expect(() => validateLatitude(91)).toThrow(RangeError);
    expect(() => validateRadius(0)).toThrow(RangeError);
    expect(() => validateAltitude(1)).toThrow(RangeError);
    expect(() => normalizeLongitude(Number.NaN)).toThrow(TypeError);
    expect(() => degreesToRadians(Number.POSITIVE_INFINITY)).toThrow(TypeError);
    expect(() => cartesianToGeo({ x: 0, y: 0, z: 0 })).toThrow(RangeError);
  });
});
