import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const SOURCE_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson";
const DATASET_VERSION = "natural-earth-50m-land-2021-03-24";
const sourceDir = resolve(process.cwd(), "assets/geography/source");
const target = resolve(sourceDir, "ne_50m_land.geojson");
const provenance = resolve(sourceDir, "PROVENANCE.json");

const response = await fetch(SOURCE_URL);
if (!response.ok) throw new Error(`source download failed: HTTP ${response.status}`);
const bytes = Buffer.from(await response.arrayBuffer());
const checksum = createHash("sha256").update(bytes).digest("hex");

let geojson;
try {
  geojson = JSON.parse(bytes.toString("utf8"));
} catch {
  throw new Error("downloaded source is not valid GeoJSON");
}
const features = geojson.type === "FeatureCollection" ? geojson.features : [geojson];
const geometryTypes = [...new Set(features.map((feature) => feature?.geometry?.type))];

await mkdir(sourceDir, { recursive: true });
await writeFile(target, bytes);
const record = {
  sourceUrl: SOURCE_URL,
  dataset: DATASET_VERSION,
  downloadDate: new Date().toISOString().slice(0, 10),
  filename: "ne_50m_land.geojson",
  bytes: bytes.length,
  sha256: checksum,
  format: "GeoJSON",
  coordinateReferenceSystem: "EPSG:4326 (longitude/latitude degrees)",
  features: features.length,
  geometryTypes,
  license: "Natural Earth public domain (https://www.naturalearthdata.com/about/terms-of-use/)",
};
await writeFile(provenance, `${JSON.stringify(record, null, 2)}\n`);

const existing = await readFile(target);
console.log(`source: ${record.filename}`);
console.log(`bytes: ${existing.length}`);
console.log(`sha256: ${checksum}`);
console.log(`features: ${features.length}`);
console.log(`geometry types: ${geometryTypes.join(", ")}`);
console.log(`license: ${record.license}`);
