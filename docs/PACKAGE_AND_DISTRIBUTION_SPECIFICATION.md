# PACKAGE_AND_DISTRIBUTION_SPECIFICATION.md

## Phase 07 verified package structure (not published)

- `build`: `tsc -p tsconfig.build.json && vite build && vite build --config vite.lib.config.ts`. Declarations go to `dist/`; the demo build still targets `dist-demo/`; the library build targets `dist/` with `emptyOutDir: false` so declarations survive.
- Exports (all targets verified present): `.` → `dist/index.js` + `dist/index.d.ts`; `./react` → `dist/react.js` + `dist/react.d.ts`; `./standalone` → `dist/standalone.js` + `dist/standalone/mount.d.ts`; `./assets/*` → `./assets/*`; `./package.json`.
- The React entry loads the R3F implementation lazily (`dist/DigitalEarthSceneImpl-*.js`) so core/vanilla consumers never load or need R3F at module evaluation.
- `files`: `dist`, `assets/geography/runtime`, `LICENSE`, `README.md`. Tarball: 54 files, 733,763 bytes (~717 kB), unpacked ~1 MB, dominated by the 720,000-byte geographic asset.
- Measured library JS (dist): `index.js` 5,725 B (2,627 B gzip / 2,228 B Brotli); shared chunk `mount-*.js` 59,650 B (16,049 B gzip / 13,903 B Brotli); `react.js` 1,423 B; scene-only chunk 1,094 B; `standalone.js` 62 B. Three.js/React/R3F remain external peers; no duplicate copies.
- Verified: `npm pack --dry-run`, `npm pack`, strict NodeNext consumer typecheck with `skipLibCheck: false`, and independent tarball installs for core/vanilla/React/R3F/Next.js consumers. `npm view digital-network-earth` E404 confirms the name is unreserved and unpublished (I-003).

Future npm package design. **Phase 02 status:** `package.json` created with version `0.1.0-dev.0` and `"private": true` (publication blocked); `package-lock.json` generated and `npm ci` verified; exports map exposes only the implemented core entry; no React entry yet. `npm view digital-network-earth` returned E404 (not published) — availability is not guaranteed and no name was reserved. Three.js, React, R3F and Drei are externalized in the Vite library config and declared as peers (React-family peers optional). No publication, tag or release occurred.

## Naming

Proposed name: `digital-network-earth` (D-06, subject to availability, **unverified**). If unavailable, evaluate a scoped name with owner approval before Phase 17. Do not reserve or publish during Phase 01.

## Distribution format

- ESM only; TypeScript declarations generated from source.
- `exports` map with two entry points:

```json
{
  ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
  "./react": { "types": "./dist/react.d.ts", "import": "./dist/react.js" }
}
```

- Core entry: engine, config, geography, types, presets.
- React entry: standalone and scene-only adapters.
- Three.js externalized; never bundled as a duplicate.
- React/Drei/R3F are optional peers required only by the React entry.
- `"sideEffects": false` where safe to preserve tree-shaking.
- Inline GLSL as string constants or bundled static assets; no runtime fetches.

## Peer dependencies (to validate in Phase 02)

| Package | Role | Required for |
|---|---|---|
| `three` | Rendering | All consumers |
| `react`, `react-dom` | React runtime | React entry only |
| `@react-three/fiber` | R3F adapter | Scene-only adapter |
| `@react-three/drei` | Optional helpers | Only where justified |

Vanilla consumers must be able to install the core without React dependencies being mandatory.

## Included files

Allowlist: `dist/`, bundled geographic assets, `README.md`, `LICENSE`, declaration files, changelog (once created). Exclude source maps if not desired, tests, fixtures, reports and development configs.

## Verification

1. `npm pack` and inspect archive contents.
2. Install into independent vanilla TS example.
3. Install into independent React example.
4. Install into independent Next.js client-component example.
5. Verify single Three.js instance in dependency tree.
6. Verify no runtime downloads.
7. Verify declarations resolve and types check.
8. Measure package and gzip size.

## Versioning and release

Semantic versioning after first approved publication. Changelog and release notes maintained per release. Compatibility matrix documents Three.js/React/R3F versions tested. Phase 20 publication and any GitHub release or tag require explicit owner approval. No deployment in Phase 01.
