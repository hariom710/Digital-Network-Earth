import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { geoToCartesian } from "../../src/geography/coordinates.ts";
import { encodeLandAsset } from "../../src/geography/geographic-data.ts";
import { PolygonIndex, validateRing } from "../../src/geography/polygon-containment.ts";
import {
  generateCandidates,
  limitDeterministically,
} from "../../src/geography/spherical-sampling.ts";
import { readSourceLock, resolveRepoRoot } from "./source-provider.ts";

const CANDIDATE_COUNT = 240_000;
const TARGET_PARTICLES = 60_000;
const SEED = 7_102_026;
const RADIUS = 1;
const ALGORITHM = "fibonacci-sphere+crossing-aware-point-in-polygon+seeded-y-rotation";

const root = resolveRepoRoot(import.meta.url);
const sourcePath = resolve(root, "assets/geography/source/ne_50m_land.geojson");
const provenancePath = resolve(root, "assets/geography/source/PROVENANCE.json");
const outputDir = resolve(root, "assets/geography/runtime");
const binaryPath = resolve(outputDir, "land-particles.bin");
const manifestPath = resolve(outputDir, "land-particles.manifest.json");

const sourceBytes = await readFile(sourcePath).catch(() => {
  throw new Error("source GeoJSON missing — run `npm run geo:prepare` first");
});
const sourceChecksum = createHash("sha256").update(sourceBytes).digest("hex");
const lock = await readSourceLock(root);
let provenance;
try {
  provenance = JSON.parse(await readFile(provenancePath, "utf8"));
} catch {
  // A clean checkout has no ignored provenance; the tracked lock is authoritative.
  provenance = {
    dataset: lock.dataset,
    sourceUrl: lock.url,
    license: lock.license,
    sha256: lock.sha256,
  };
}
if (lock.sha256 !== sourceChecksum || provenance.sha256 !== sourceChecksum) {
  throw new Error("source checksum does not match the tracked lock — refusing to generate assets");
}

const geojson = JSON.parse(sourceBytes.toString("utf8"));
const features = geojson.type === "FeatureCollection" ? geojson.features : [geojson];
const polygons = [];
let ringCount = 0;
let vertexCount = 0;

for (const feature of features) {
  const geometry = feature?.geometry;
  if (!geometry) continue;
  const groups =
    geometry.type === "Polygon"
      ? [geometry.coordinates]
      : geometry.type === "MultiPolygon"
        ? geometry.coordinates
        : [];
  for (const rings of groups) {
    const converted = rings.map((ring) => {
      ringCount += 1;
      vertexCount += ring.length;
      return ring.map(([longitude, latitude]) => [longitude, latitude]);
    });
    if (converted.length === 0) continue;
    validateRing(converted[0]);
    polygons.push({ exterior: converted[0], holes: converted.slice(1) });
  }
}
if (polygons.length === 0) throw new Error("no polygon geometry found in source dataset");

const index = new PolygonIndex(polygons);
const candidates = generateCandidates(CANDIDATE_COUNT, SEED);
const accepted = [];
for (const candidate of candidates) {
  const { x, y, z } = candidate;
  const latitude = (Math.asin(y) * 180) / Math.PI;
  const longitude = (Math.atan2(z, x) * 180) / Math.PI;
  if (index.isLand(longitude, latitude)) accepted.push(geoToCartesian(latitude, longitude, RADIUS));
}
const selected = limitDeterministically(accepted, TARGET_PARTICLES);
const binary = encodeLandAsset(selected);
const assetChecksum = createHash("sha256").update(Buffer.from(binary)).digest("hex");

const manifest = {
  formatVersion: 1,
  sourceDataset: provenance.dataset,
  sourceVersion: provenance.dataset,
  sourceUrl: provenance.sourceUrl,
  sourceChecksum,
  algorithm: ALGORITHM,
  seed: SEED,
  candidateCount: CANDIDATE_COUNT,
  particleCount: selected.length,
  radius: RADIUS,
  coordinateConvention: "Y-up, +X lon 0, +Z lon 90E, unit radius",
  byteLength: binary.byteLength,
  assetChecksum,
  license: provenance.license,
  generatedBy: "Phase 02 deterministic geographic preprocessor v1",
  polygonCount: polygons.length,
  ringCount,
  vertexCount,
};

await mkdir(outputDir, { recursive: true });
await writeFile(binaryPath, Buffer.from(binary));
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

console.log(`polygons: ${polygons.length}`);
console.log(`rings: ${ringCount}`);
console.log(`vertices: ${vertexCount}`);
console.log(`candidates: ${CANDIDATE_COUNT}`);
console.log(`accepted land candidates: ${accepted.length}`);
console.log(`particles written: ${selected.length}`);
console.log(`asset bytes: ${binary.byteLength}`);
console.log(`asset sha256: ${assetChecksum}`);
