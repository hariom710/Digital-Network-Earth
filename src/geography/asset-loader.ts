import { decodeLandAsset, validateLandAsset } from "./geographic-data.ts";
import type { LandAssetManifest } from "./types.ts";

export interface LandAssetLoadResult {
  readonly positions: Float32Array;
  readonly manifest: LandAssetManifest;
}

/** Browser-safe loader; no Node modules and no runtime service dependency. */
export async function loadLandAsset(
  assetUrl: string,
  manifestUrl?: string,
): Promise<LandAssetLoadResult> {
  if (!assetUrl || typeof assetUrl !== "string")
    throw new TypeError("assetUrl must be a non-empty string");
  const manifestTarget = manifestUrl ?? assetUrl.replace(/\.bin(?:[?#].*)?$/, ".manifest.json");
  const manifestResponse = await fetch(manifestTarget);
  if (!manifestResponse.ok)
    throw new Error(`geographic manifest fetch failed: HTTP ${manifestResponse.status}`);
  const manifest = (await manifestResponse.json()) as LandAssetManifest;
  const response = await fetch(assetUrl);
  if (!response.ok) throw new Error(`geographic asset fetch failed: HTTP ${response.status}`);
  const buffer = await response.arrayBuffer();
  validateLandAsset(buffer, manifest);
  return { positions: decodeLandAsset(buffer), manifest };
}
