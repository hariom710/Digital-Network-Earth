import { describe, expect, it } from "vitest";

import {
  ASSET_FORMAT_VERSION,
  BYTES_PER_PARTICLE,
  decodeLandAsset,
  encodeLandAsset,
  toVectorArray,
  validateLandAsset,
} from "../../src/geography/geographic-data.ts";
import type { LandAssetManifest } from "../../src/geography/types.ts";

const points = [
  { x: 1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 },
  { x: 0, y: 0, z: 1 },
];

function manifest(overrides: Partial<LandAssetManifest> = {}): LandAssetManifest {
  return {
    formatVersion: ASSET_FORMAT_VERSION,
    sourceDataset: "test",
    sourceVersion: "test",
    sourceUrl: "test",
    sourceChecksum: "test",
    algorithm: "test",
    seed: 1,
    candidateCount: 3,
    particleCount: 3,
    radius: 1,
    coordinateConvention: "test",
    byteLength: 3 * BYTES_PER_PARTICLE,
    assetChecksum: "test",
    license: "test",
    generatedBy: "test",
    ...overrides,
  };
}

describe("geographic asset format", () => {
  it("encodes and decodes deterministic typed arrays", () => {
    const first = encodeLandAsset(points);
    const second = encodeLandAsset(points);
    expect(Buffer.from(first).equals(Buffer.from(second))).toBe(true);
    expect(toVectorArray(decodeLandAsset(first))).toEqual(points);
  });

  it("validates version, byte length, particle count and finite coordinates", () => {
    const buffer = encodeLandAsset(points);
    expect(() => validateLandAsset(buffer, manifest())).not.toThrow();
    expect(() => validateLandAsset(buffer, manifest({ formatVersion: 99 }))).toThrow(TypeError);
    expect(() => validateLandAsset(buffer, manifest({ particleCount: 4 }))).toThrow(TypeError);
    const corrupted = new DataView(buffer.slice(0));
    corrupted.setFloat32(0, Number.NaN, true);
    expect(() => validateLandAsset(corrupted.buffer, manifest())).toThrow(TypeError);
    const wrongRadius = new DataView(buffer.slice(0));
    wrongRadius.setFloat32(0, 2, true);
    expect(() => validateLandAsset(wrongRadius.buffer, manifest())).toThrow(RangeError);
  });

  it("rejects misaligned buffers", () => {
    expect(() => decodeLandAsset(new ArrayBuffer(7))).toThrow(TypeError);
  });
});
