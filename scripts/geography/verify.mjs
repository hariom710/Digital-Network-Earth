import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
  ASSET_FORMAT_VERSION,
  BYTES_PER_PARTICLE,
  decodeLandAsset,
  validateLandAsset,
} from "../../src/geography/geographic-data.ts";
import { resolveRepoRoot } from "./source-provider.ts";

const root = resolveRepoRoot(import.meta.url);
const binaryPath = resolve(root, "assets/geography/runtime/land-particles.bin");
const manifestPath = resolve(root, "assets/geography/runtime/land-particles.manifest.json");

const buffer = await readFile(binaryPath);
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const checksum = createHash("sha256").update(buffer).digest("hex");

const problems = [];
if (manifest.formatVersion !== ASSET_FORMAT_VERSION) problems.push("format version mismatch");
if (manifest.assetChecksum !== checksum) problems.push("asset checksum mismatch");
if (manifest.byteLength !== buffer.byteLength) problems.push("byte length mismatch");
try {
  validateLandAsset(
    buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
    manifest,
  );
} catch (error) {
  problems.push(
    `asset validation failed: ${error instanceof Error ? error.message : String(error)}`,
  );
}

const values = decodeLandAsset(
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
);
let minLatitude = Infinity;
let maxLatitude = -Infinity;
for (let index = 0; index < values.length; index += BYTES_PER_PARTICLE) {
  const latitude = (Math.asin(values[index + 1] / manifest.radius) * 180) / Math.PI;
  minLatitude = Math.min(minLatitude, latitude);
  maxLatitude = Math.max(maxLatitude, latitude);
}

if (problems.length > 0) {
  console.error(`FAIL: ${problems.join("; ")}`);
  process.exit(1);
}

console.log("PASS: geographic asset integrity");
console.log(`particles: ${manifest.particleCount}`);
console.log(`bytes: ${buffer.byteLength}`);
console.log(`sha256: ${checksum}`);
console.log(`source: ${manifest.sourceDataset}`);
console.log(`source sha256: ${manifest.sourceChecksum}`);
console.log(`seed: ${manifest.seed}`);
console.log(`latitude range: ${minLatitude.toFixed(2)} .. ${maxLatitude.toFixed(2)}`);
