import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { validateLandAsset } from "../../src/geography/geographic-data.ts";
import { PolygonIndex } from "../../src/geography/polygon-containment.ts";
import type { GeographicPolygon, LandAssetManifest } from "../../src/geography/types.ts";

const root = process.cwd();

describe("generated geographic assets", () => {
  it("loads and validates the generated land particle asset", async () => {
    const bytes = await readFile(resolve(root, "assets/geography/runtime/land-particles.bin"));
    const manifest = JSON.parse(
      await readFile(
        resolve(root, "assets/geography/runtime/land-particles.manifest.json"),
        "utf8",
      ),
    ) as LandAssetManifest;
    const checksum = createHash("sha256").update(bytes).digest("hex");
    expect(checksum).toBe(manifest.assetChecksum);
    expect(bytes.byteLength).toBe(manifest.byteLength);
    expect(manifest.particleCount).toBeGreaterThan(1000);
    expect(() =>
      validateLandAsset(
        bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
        manifest,
      ),
    ).not.toThrow();
  });

  it("classifies representative land and ocean locations on the source dataset", async () => {
    const sourcePath = resolve(root, "assets/geography/source/ne_50m_land.geojson");
    const bytes = await readFile(sourcePath).catch(() => {
      throw new Error(
        `Pinned geographic source is missing at ${sourcePath}. ` +
          "Run `npm run geo:prepare` before integration tests; it verifies the source SHA-256 from the tracked source lock.",
      );
    });
    const geojson = JSON.parse(bytes.toString("utf8"));
    const polygons: GeographicPolygon[] = [];
    for (const feature of geojson.features as Array<{
      geometry: { type: string; coordinates: unknown };
    }>) {
      const geometry = feature.geometry;
      const groups =
        geometry.type === "Polygon"
          ? [geometry.coordinates as number[][][]]
          : geometry.type === "MultiPolygon"
            ? (geometry.coordinates as number[][][][])
            : [];
      for (const rings of groups) {
        const converted = rings.map((ring) =>
          ring.map((pair) => {
            const lon = pair[0];
            const lat = pair[1];
            if (typeof lon !== "number" || typeof lat !== "number") {
              throw new Error("invalid coordinate pair in source geometry");
            }
            return [lon, lat] as const;
          }),
        );
        const exterior = converted[0];
        if (exterior) polygons.push({ exterior, holes: converted.slice(1) });
      }
    }
    const index = new PolygonIndex(polygons);

    const land: Array<[number, number, string]> = [
      [45, 100, "Asia"],
      [5, 20, "Africa"],
      [50, 10, "Europe"],
      [40, -100, "North America"],
      [-10, -60, "South America"],
      [-25, 134, "Australia"],
      [-80, 0, "Antarctica"],
    ];
    const ocean: Array<[number, number, string]> = [
      [0, -150, "Pacific Ocean"],
      [0, -30, "Atlantic Ocean"],
      [-20, 80, "Indian Ocean"],
    ];
    for (const [latitude, longitude, label] of land) {
      expect(index.isLand(longitude, latitude), `${label} should be land`).toBe(true);
    }
    for (const [latitude, longitude, label] of ocean) {
      expect(index.isLand(longitude, latitude), `${label} should be ocean`).toBe(false);
    }
  });
});
