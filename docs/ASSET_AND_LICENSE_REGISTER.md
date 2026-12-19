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
| Natural Earth land/coastlines | Planned official source | 1:50m candidate, 1:10m evaluation | **UNVERIFIED** — primary source not checked | Must be confirmed before bundling | NOT DOWNLOADED |
| Bundled typed-array derivative | Planned preprocessing of above | Derived | Subject to source verification | Only after evidence recorded | NOT CREATED |

Do not state that Natural Earth licensing has been verified. Record exact source URL, dataset version, checksum and license text here when verification occurs in Phase 03.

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
