import type { CartesianVector, GeoCoordinate } from "./types.ts";

/** Axis convention: Y is north, X is prime meridian, positive longitude rotates toward +Z. */
export const COORDINATE_CONVENTION =
  "Three.js Y-up; +X at lon 0 on the equator; +Y at 90N; +Z at 90E; radius = Earth radius + altitude.";

export const DEGREES_TO_RADIANS = Math.PI / 180;
export const RADIANS_TO_DEGREES = 180 / Math.PI;
export const DEFAULT_EARTH_RADIUS = 1;
export const MAX_ABSOLUTE_ALTITUDE = 0.5;

export function degreesToRadians(degrees: number): number {
  assertFinite(degrees, "degrees");
  return degrees * DEGREES_TO_RADIANS;
}

export function radiansToDegrees(radians: number): number {
  assertFinite(radians, "radians");
  return radians * RADIANS_TO_DEGREES;
}

/** Normalizes longitude to [-180, 180). Both 180 and -180 map to -180. */
export function normalizeLongitude(longitude: number): number {
  assertFinite(longitude, "longitude");
  const wrapped = ((((longitude + 180) % 360) + 360) % 360) - 180;
  return Object.is(wrapped, -0) ? 0 : wrapped;
}

export function validateLatitude(latitude: number): number {
  assertFinite(latitude, "latitude");
  if (latitude < -90 || latitude > 90) {
    throw new RangeError(`latitude must be in [-90, 90], received ${latitude}`);
  }
  return latitude;
}

export function validateRadius(radius: number): number {
  assertFinite(radius, "radius");
  if (radius <= 0) throw new RangeError(`radius must be positive, received ${radius}`);
  return radius;
}

export function validateAltitude(altitude: number): number {
  assertFinite(altitude, "altitude");
  if (Math.abs(altitude) > MAX_ABSOLUTE_ALTITUDE) {
    throw new RangeError(
      `altitude magnitude must be <= ${MAX_ABSOLUTE_ALTITUDE}, received ${altitude}`,
    );
  }
  return altitude;
}

export function validateGeoCoordinate(latitude: number, longitude: number): GeoCoordinate {
  return { latitude: validateLatitude(latitude), longitude: normalizeLongitude(longitude) };
}

export function geoToCartesian(
  latitude: number,
  longitude: number,
  radius: number = DEFAULT_EARTH_RADIUS,
  altitude = 0,
): CartesianVector {
  const phi = degreesToRadians(validateLatitude(latitude));
  const theta = degreesToRadians(normalizeLongitude(longitude));
  const r = validateRadius(radius) + validateAltitude(altitude);
  const cosPhi = Math.cos(phi);
  return {
    x: r * cosPhi * Math.cos(theta),
    y: r * Math.sin(phi),
    z: r * cosPhi * Math.sin(theta),
  };
}

export function cartesianToGeo(vector: CartesianVector): GeoCoordinate {
  const length = Math.hypot(vector.x, vector.y, vector.z);
  if (!Number.isFinite(length) || length === 0) {
    throw new RangeError("cartesian vector must be finite and non-zero");
  }
  const latitude = radiansToDegrees(Math.asin(vector.y / length));
  const longitude = normalizeLongitude(radiansToDegrees(Math.atan2(vector.z, vector.x)));
  return { latitude, longitude };
}

export function angularDistance(a: CartesianVector, b: CartesianVector): number {
  const dot = (a.x * b.x + a.y * b.y + a.z * b.z) / (magnitude(a) * magnitude(b));
  return Math.acos(Math.min(1, Math.max(-1, dot)));
}

function magnitude(vector: CartesianVector): number {
  const length = Math.hypot(vector.x, vector.y, vector.z);
  if (!Number.isFinite(length) || length === 0)
    throw new RangeError("vector must be finite and non-zero");
  return length;
}

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite, received ${value}`);
}
