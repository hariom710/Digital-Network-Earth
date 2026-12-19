import { prepareSource, resolveRepoRoot } from "./source-provider.ts";

const root = resolveRepoRoot(import.meta.url);

try {
  const result = await prepareSource({ root, log: (message) => console.log(message) });
  console.log(`source: ${result.reused ? "reused verified" : "acquired pinned"} dataset`);
  console.log(`bytes: ${result.bytes.byteLength}`);
  console.log(`features: ${result.features}`);
  console.log(`geometry types: ${result.geometryTypes.join(", ")}`);
  console.log(`path: ${result.path}`);
  console.log(`license: Natural Earth public domain (verified in Phase 02)`);
} catch (error) {
  console.error(`geo:prepare FAILED: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
