import { createHash } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export interface SourceLock {
  readonly dataset: string;
  readonly filename: string;
  readonly format: string;
  readonly coordinateReferenceSystem: string;
  readonly url: string;
  readonly pinnedUrl: string;
  readonly upstreamCommit: string;
  readonly bytes: number;
  readonly sha256: string;
  readonly features: number;
  readonly license: string;
  readonly licenseSource: string;
}

export interface PreparedSource {
  readonly reused: boolean;
  readonly bytes: Buffer;
  readonly path: string;
  readonly provenancePath: string;
  readonly features: number;
  readonly geometryTypes: readonly string[];
}

export interface SourceProviderOptions {
  readonly root: string;
  readonly fetcher?: (url: string) => Promise<Response>;
  readonly maxAttempts?: number;
  readonly timeoutMs?: number;
  readonly log?: (message: string) => void;
}

export const SOURCE_LOCK_RELATIVE_PATH = "assets/geography/source-lock.json";
export const SOURCE_DIRECTORY_RELATIVE_PATH = "assets/geography/source";

/** Resolves the repository root from a module URL; independent of process.cwd(). */
export function resolveRepoRoot(moduleUrl: string): string {
  return fileURLToPath(new URL("../../", moduleUrl));
}

export async function readSourceLock(root: string): Promise<SourceLock> {
  const lockPath = join(root, SOURCE_LOCK_RELATIVE_PATH);
  let parsed: unknown;
  try {
    parsed = JSON.parse(await readFile(lockPath, "utf8"));
  } catch (error) {
    throw new Error(
      `Missing or invalid tracked source lock at ${SOURCE_LOCK_RELATIVE_PATH}. ` +
        `Run this command from a checkout that contains it. Cause: ${describe(error)}`,
    );
  }
  const lock = parsed as Partial<SourceLock>;
  const required: ReadonlyArray<keyof SourceLock> = [
    "dataset",
    "filename",
    "format",
    "coordinateReferenceSystem",
    "url",
    "pinnedUrl",
    "upstreamCommit",
    "bytes",
    "sha256",
    "features",
    "license",
    "licenseSource",
  ];
  const missing = required.filter((key) => lock[key] === undefined || lock[key] === "");
  if (missing.length > 0) throw new Error(`Source lock is incomplete: ${missing.join(", ")}`);
  if (!/^[a-f0-9]{64}$/.test(lock.sha256 ?? ""))
    throw new Error("Source lock checksum is not SHA-256");
  if (!Number.isInteger(lock.bytes) || (lock.bytes ?? 0) <= 0) {
    throw new Error("Source lock byte length is invalid");
  }
  if (!Number.isInteger(lock.features) || (lock.features ?? 0) <= 0) {
    throw new Error("Source lock feature count is invalid");
  }
  return lock as SourceLock;
}

export function computeSha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export interface SourceValidation {
  readonly features: number;
  readonly geometryTypes: readonly string[];
}

/** Verifies byte length, checksum, JSON validity and feature count before use. */
export function verifySourceBytes(bytes: Buffer, lock: SourceLock): SourceValidation {
  if (bytes.byteLength !== lock.bytes) {
    throw new Error(
      `Source byte length ${bytes.byteLength} does not match pinned ${lock.bytes} for ${lock.dataset}.`,
    );
  }
  const checksum = computeSha256(bytes);
  if (checksum !== lock.sha256) {
    throw new Error(
      `Source checksum mismatch for ${lock.dataset}: expected ${lock.sha256}, received ${checksum}. ` +
        `Refusing to use an unverified dataset; do not update the lock automatically.`,
    );
  }
  let geojson: { type?: string; features?: unknown[] };
  try {
    geojson = JSON.parse(bytes.toString("utf8")) as typeof geojson;
  } catch (error) {
    throw new Error(`Pinned source is not valid GeoJSON: ${describe(error)}`);
  }
  const features = geojson.type === "FeatureCollection" ? geojson.features : undefined;
  if (!Array.isArray(features)) throw new Error("Pinned source is not a GeoJSON FeatureCollection");
  if (features.length !== lock.features) {
    throw new Error(
      `Source feature count ${features.length} does not match pinned ${lock.features}.`,
    );
  }
  const geometryTypes = [
    ...new Set(
      features.map(
        (feature) => (feature as { geometry?: { type?: string } })?.geometry?.type ?? "unknown",
      ),
    ),
  ];
  return { features: features.length, geometryTypes };
}

async function downloadVerified(
  lock: SourceLock,
  fetcher: (url: string) => Promise<Response>,
  maxAttempts: number,
  timeoutMs: number,
  log: (message: string) => void,
): Promise<Buffer> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      log(
        `Downloading pinned source (attempt ${attempt}/${maxAttempts}, timeout ${timeoutMs}ms): ${lock.pinnedUrl}`,
      );
      const response = await fetcher(lock.pinnedUrl);
      if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      verifySourceBytes(bytes, lock);
      return bytes;
    } catch (error) {
      lastError = error;
      log(`Attempt ${attempt} failed: ${describe(error)}`);
      if (attempt < maxAttempts) await delay(250 * attempt);
    }
  }
  throw new Error(
    `Could not obtain verified source after ${maxAttempts} attempts: ${describe(lastError)}`,
  );
}

export async function prepareSource(options: SourceProviderOptions): Promise<PreparedSource> {
  const { root } = options;
  const fetcher =
    options.fetcher ??
    ((url: string) => fetch(url, { signal: AbortSignal.timeout(options.timeoutMs ?? 60_000) }));
  const maxAttempts = options.maxAttempts ?? 3;
  const log = options.log ?? (() => undefined);
  const lock = await readSourceLock(root);
  const sourceDir = join(root, SOURCE_DIRECTORY_RELATIVE_PATH);
  const target = join(sourceDir, lock.filename);
  const provenancePath = join(sourceDir, "PROVENANCE.json");

  await mkdir(sourceDir, { recursive: true });

  let bytes: Buffer | undefined;
  let reused = false;
  try {
    const existing = await readFile(target);
    const validation = verifySourceBytes(existing, lock);
    bytes = existing;
    reused = true;
    log(`Reusing verified source: ${lock.filename}`);
    log(`features: ${validation.features}`);
  } catch (error) {
    log(`Existing source unusable (${describe(error)}) — acquiring pinned source.`);
    await rm(target, { force: true });
  }

  if (!bytes) {
    bytes = await downloadVerified(lock, fetcher, maxAttempts, options.timeoutMs ?? 60_000, log);
    const temporary = `${target}.part`;
    try {
      await writeFile(temporary, bytes);
      await rename(temporary, target);
    } catch (error) {
      await rm(temporary, { force: true });
      throw new Error(`Could not write verified source: ${describe(error)}`);
    }
  }

  const validation = verifySourceBytes(bytes, lock);
  const record = {
    sourceUrl: lock.pinnedUrl,
    dataset: lock.dataset,
    filename: lock.filename,
    format: lock.format,
    coordinateReferenceSystem: lock.coordinateReferenceSystem,
    bytes: bytes.byteLength,
    sha256: lock.sha256,
    features: validation.features,
    geometryTypes: validation.geometryTypes,
    license: lock.license,
    licenseSource: lock.licenseSource,
    upstreamCommit: lock.upstreamCommit,
  };
  await writeFile(provenancePath, `${JSON.stringify(record, null, 2)}\n`);

  return {
    reused,
    bytes,
    path: target,
    provenancePath,
    features: validation.features,
    geometryTypes: validation.geometryTypes,
  };
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
