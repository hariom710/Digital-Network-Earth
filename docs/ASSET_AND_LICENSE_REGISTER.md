# ASSET_AND_LICENSE_REGISTER.md

Asset provenance and licensing record. No third-party license has been verified in Phase 01; entries marked UNVERIFIED must not be treated as evidence.

## Project-owned assets

| Asset | Source | License | Status |
|---|---|---|---|
| Source code and documentation | Project authors | MIT (`LICENSE`) | Present, verified |
| GLSL shaders (planned) | Written for this project | MIT | NOT CREATED |
| Generated particle buffers (planned) | Derived from licensed geographic data | Subject to source terms | NOT CREATED |
| Demo UI (planned) | Written for this project | MIT | NOT CREATED |

## Geographic data

| Asset | Source | Resolution | License evidence | Redistribution | Status |
|---|---|---|---|---|---|
| Natural Earth land GeoJSON | `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson` | 1:50m | **VERIFIED** — see evidence below | Permitted (public domain) | DOWNLOADED, temporary (gitignored) |
| Bundled land particle asset | Derived from above | 1:50m | Derived from verified public-domain source | Permitted | GENERATED AND COMMITTED |

### Verified license evidence (Phase 02)

Primary source: `https://www.naturalearthdata.com/about/terms-of-use/` (accessed 2026-12-19). Exact statement: "All versions of Natural Earth raster + vector map data found on this website are in the public domain. You may use the maps in any manner, including modifying the content and design, electronic dissemination, and offset printing... No permission is needed to use Natural Earth. Crediting the authors is unnecessary."

Dataset: `natural-earth-50m-land-2021-03-24`, 1,420 features (Polygon/MultiPolygon), 1,636,166 bytes, SHA-256 `e874b27a51d146452be360cafb3cc50c86001074a67d534113e6534682f9826b`. Downstream vector source: official Natural Earth vector repository `nvkelso/natural-earth-vector`.

Generated runtime asset: `assets/geography/runtime/land-particles.bin`, 720,000 bytes, SHA-256 `ef5bfa4fe0c1b30a2cedc22dca54dcd2a1ab12c78891a2e37d4fbb898c1318ae`, 60,000 particles, seed 7102026, deterministic byte-identical regeneration verified.

The raw downloaded GeoJSON and provenance file are temporary preprocessing artifacts and are gitignored; only the derived compact asset is committed. No large archive is committed.

## Phase 07 distribution verification

`npm pack --dry-run` and `npm pack` confirmed the tarball includes only `dist/`, `assets/geography/runtime/land-particles.bin` (720,000 bytes, SHA-256 `ef5bfa4f…3eae`), `land-particles.manifest.json` (932 bytes), `LICENSE`, `README.md` and `package.json`. No raw GeoJSON, reports, screenshots, Playwright traces, credentials, private reference image or development fixtures are distributed. Independent consumers loaded the asset from the installed tarball with no preprocessing, CDN, hardcoded URL or network request beyond the local asset path. MIT project license and Natural Earth public-domain status were reaffirmed; no third-party notice is missing from the distributed set.

## Reference image

| Asset | Expected path | Availability | Redistribution |
|---|---|---|---|
| Owner-provided reference | `docs/references/earth-reference.webp` | **MISSING** | Not permitted without explicit owner permission |

No substitute image has been created or used. No analysis of a missing reference has been claimed.

## Third-party dependency licenses (registry metadata observed in Phase 00)

| Package | License | Role |
|---|---|---|
| `three` | MIT | Core rendering |
| `react`, `react-dom` | MIT | React integration |
| `@react-three/fiber` | MIT | R3F adapter |
| `@react-three/drei` | MIT | Optional helpers |
| `vite` | MIT | Build |
| `vitest` | MIT | Unit testing |
| `@playwright/test` | Apache-2.0 | Browser testing |
| `eslint` | MIT | Linting |
| `prettier` | MIT | Formatting |
| `typescript` | Apache-2.0 (7.x registry metadata) | Compiler; 5.9.3 baseline to be pinned in Phase 02 |

Exact versions and license files must be revalidated in Phase 02 from installed packages.

## README presentation services

capsule-render.vercel.app, shields.io, skillicons.dev and readme-typing-svg.demolab.com render README visuals only. They are not runtime dependencies, are not required for offline library operation, and must not introduce tracking into the library.
