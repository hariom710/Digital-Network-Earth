import type { CartesianVector, LandAssetManifest } from "./types.ts";

export const ASSET_FORMAT_VERSION = 1;
export const COMPONENTS_PER_PARTICLE = 3;
export const BYTES_PER_COMPONENT = 4;
export const BYTES_PER_PARTICLE = COMPONENTS_PER_PARTICLE * BYTES_PER_COMPONENT;
export const UNIT_RADIUS_TOLERANCE = 1e-3;

export function encodeLandAsset(points: readonly CartesianVector[]): ArrayBuffer {
  const buffer = new ArrayBuffer(points.length * BYTES_PER_PARTICLE);
  const view = new DataView(buffer);
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index] as CartesianVector;
    const offset = index * BYTES_PER_PARTICLE;
    view.setFloat32(offset, point.x, true);
    view.setFloat32(offset + 4, point.y, true);
    view.setFloat32(offset + 8, point.z, true);
  }
  return buffer;
}

export function decodeLandAsset(buffer: ArrayBuffer): Float32Array {
  if (buffer.byteLength % BYTES_PER_PARTICLE !== 0) {
    throw new TypeError("asset byte length is not a multiple of 12");
  }
  return new Float32Array(buffer, 0, buffer.byteLength / BYTES_PER_COMPONENT);
}

export function validateLandAsset(buffer: ArrayBuffer, manifest: LandAssetManifest): void {
  if (manifest.formatVersion !== ASSET_FORMAT_VERSION) {
    throw new TypeError(`unsupported asset format version: ${manifest.formatVersion}`);
  }
  if (buffer.byteLength !== manifest.particleCount * BYTES_PER_PARTICLE) {
    throw new TypeError(
      `byte length ${buffer.byteLength} does not match particle count ${manifest.particleCount}`,
    );
  }
  const values = decodeLandAsset(buffer);
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index] as number;
    if (!Number.isFinite(value)) throw new TypeError(`non-finite coordinate at index ${index}`);
  }
  for (let index = 0; index < values.length; index += COMPONENTS_PER_PARTICLE) {
    const x = values[index] as number;
    const y = values[index + 1] as number;
    const z = values[index + 2] as number;
    const radius = Math.hypot(x, y, z);
    if (Math.abs(radius - manifest.radius) > UNIT_RADIUS_TOLERANCE) {
      throw new RangeError(
        `particle ${index / 3} has radius ${radius}, expected ${manifest.radius}`,
      );
    }
  }
}

export function toVectorArray(values: Float32Array): CartesianVector[] {
  const result: CartesianVector[] = new Array(values.length / COMPONENTS_PER_PARTICLE);
  for (let index = 0; index < result.length; index += 1) {
    const offset = index * COMPONENTS_PER_PARTICLE;
    result[index] = {
      x: values[offset] as number,
      y: values[offset + 1] as number,
      z: values[offset + 2] as number,
    };
  }
  return result;
}
