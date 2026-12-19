import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import {
  computeSha256,
  prepareSource,
  readSourceLock,
  resolveRepoRoot,
  SOURCE_LOCK_RELATIVE_PATH,
  verifySourceBytes,
  type SourceLock,
} from "../../scripts/geography/source-provider.ts";

const repoRoot = resolve(process.cwd());
const temporaryRoots: string[] = [];

async function temporaryRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "dne-source-"));
  temporaryRoots.push(root);
  return root;
}

function syntheticGeoJSON(): Buffer {
  return Buffer.from(
    JSON.stringify({
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: {
            type: "Polygon",
            coordinates: [
              [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 0],
              ],
            ],
          },
          properties: {},
        },
      ],
    }),
  );
}

async function syntheticLock(root: string, bytes: Buffer): Promise<SourceLock> {
  const template = await readSourceLock(repoRoot);
  const lock: SourceLock = {
    ...template,
    dataset: "synthetic-fixture",
    bytes: bytes.byteLength,
    sha256: computeSha256(bytes),
    features: 1,
  };
  const lockPath = join(root, SOURCE_LOCK_RELATIVE_PATH);
  await mkdir(dirname(lockPath), { recursive: true });
  await writeFile(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
  return lock;
}

afterEach(async () => {
  for (const root of temporaryRoots.splice(0)) await rm(root, { recursive: true, force: true });
});

describe("geographic source provider", () => {
  it("resolves the repository root from a module URL, not process.cwd()", async () => {
    const root = await temporaryRoot();
    const moduleUrl = pathToFileURL(join(root, "scripts", "geography", "prepare.mjs")).href;
    expect(resolve(resolveRepoRoot(moduleUrl))).toBe(resolve(root));
  });

  it("fails clearly when the tracked source lock is missing", async () => {
    const root = await temporaryRoot();
    await expect(readSourceLock(root)).rejects.toThrow(/source lock/i);
  });

  it("reuses an existing verified source without network access", async () => {
    const root = await temporaryRoot();
    const bytes = syntheticGeoJSON();
    const lock = await syntheticLock(root, bytes);
    const target = join(root, "assets/geography/source", lock.filename);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, bytes);

    const result = await prepareSource({
      root,
      fetcher: () => {
        throw new Error("network must not be used for a verified source");
      },
    });
    expect(result.reused).toBe(true);
    expect(result.features).toBe(1);
    expect(await readFile(target)).toEqual(bytes);
  });

  it("acquires and verifies a missing source using the pinned URL", async () => {
    const root = await temporaryRoot();
    const bytes = syntheticGeoJSON();
    await syntheticLock(root, bytes);
    const requested: string[] = [];
    const result = await prepareSource({
      root,
      fetcher: async (url) => {
        requested.push(url);
        return new Response(new Uint8Array(bytes), { status: 200 });
      },
    });
    expect(result.reused).toBe(false);
    expect(requested).toEqual([(await readSourceLock(root)).pinnedUrl]);
    expect(result.bytes).toEqual(bytes);
  });

  it("rejects a checksum mismatch and leaves no source file", async () => {
    const root = await temporaryRoot();
    const bytes = syntheticGeoJSON();
    const lock = await syntheticLock(root, bytes);
    const tampered = Buffer.from(
      bytes.toString("utf8").replace("FeatureCollection", "FeatureCollectioN"),
    );
    await expect(
      prepareSource({
        root,
        maxAttempts: 1,
        fetcher: async () => new Response(new Uint8Array(tampered), { status: 200 }),
      }),
    ).rejects.toThrow(/checksum mismatch/i);
    await expect(readFile(join(root, "assets/geography/source", lock.filename))).rejects.toThrow();
  });

  it("replaces a corrupted or incomplete existing source", async () => {
    const root = await temporaryRoot();
    const bytes = syntheticGeoJSON();
    const lock = await syntheticLock(root, bytes);
    const target = join(root, "assets/geography/source", lock.filename);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, bytes.subarray(0, 5));

    const result = await prepareSource({
      root,
      maxAttempts: 1,
      fetcher: async () => new Response(new Uint8Array(bytes), { status: 200 }),
    });
    expect(result.reused).toBe(false);
    expect(await readFile(target)).toEqual(bytes);
  });

  it("rejects a source with the wrong feature count", async () => {
    const bytes = syntheticGeoJSON();
    const lock: SourceLock = {
      ...(await readSourceLock(repoRoot)),
      bytes: bytes.byteLength,
      sha256: computeSha256(bytes),
      features: 99,
    };
    expect(() => verifySourceBytes(bytes, lock)).toThrow(/feature count/i);
  });
});
