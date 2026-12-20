# MASTER_PROJECT_REQUIREMENTS.md

Authoritative, testable requirements for Digital Network Earth. All requirements are **PLANNED** unless a phase report explicitly records implementation and verification. Acceptance mapping is in `docs/TEST_CASE_REGISTER.md`. Requirements are referenced by feature IDs in `docs/MASTER_FEATURE_REGISTER.md`.

## Executive overview

An independent TypeScript/Three.js library rendering a premium real-time 3D Earth from accurate Natural Earth geography, with animated network nodes, connections, data transmission, atmosphere, rotation and interaction. Framework-independent core; React as an adapter. First consumer: the Hariom Balang portfolio, after separate approval.

## Problem statement and users

Developers embedding a high-quality Earth in portfolios, dashboards, websites, R3F scenes and Next.js client components currently face tightly coupled, low-fidelity or texture-only globe components. This library supplies a reusable, offline, high-fidelity alternative. Users: library consumers (vanilla TS/JS, React, R3F, Next.js), the portfolio owner, and future contributors.

## Scope and out of scope

In scope: geographic processing, six rendering layers, animation, interaction, typed config, adapters, tests, packaging. Out of scope: backend, database, auth, telemetry, remote APIs, runtime downloads, portfolio modification before Phase 21, npm publication before approval.

## Functional requirements (FR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| FR-01 | Provide a genuine real-time WebGL 2 3D globe, never a static substitute | Browser render + frame-change assertions |
| FR-02 | Create a library-owned standalone renderer with container sizing | Standalone integration test |
| FR-03 | Provide a scene-only engine injectable into an existing Three.js scene | Scene-injection test |
| FR-04 | Expose createDigitalEarth(config) returning a managed instance | API unit test |
| FR-05 | Support runtime config updates without full scene rebuild | Update test comparing object identity |
| FR-06 | Support start, stop, pause, resume, reset and dispose | Lifecycle test |
| FR-07 | Support multiple independent instances | Multi-instance test |
| FR-08 | Provide default configuration and preset exports | Export presence + validation test |
| FR-09 | Validate numeric ranges, coordinates and network relationships | Validation unit tests |
| FR-10 | Provide vanilla JS/TS and React entry points | Package export test (Phase 17) |
| FR-11 | Report errors through typed, documented errors | Error contract test |
| FR-12 | Support explicit renderer/camera ownership boundaries | Ownership test in both adapters |

## Visual requirements (VR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| VR-01 | Dark ocean sphere with correct silhouette | Screenshot + owner acceptance |
| VR-02 | Accurate continent particles from real geography | Geographic regression test + visual review |
| VR-03 | Cyan/blue/violet/magenta gradient with highlight | Preset config assertion + visual review |
| VR-04 | Glowing network nodes on and above surface | Visual review |
| VR-05 | Luminous, batched connections with arcs | Visual + draw-call test |
| VR-06 | Traveling data particles with trails | Animation-state test + visual review |
| VR-07 | Fresnel atmospheric glow | Visual review |
| VR-08 | Transparent background support | Alpha-channel pixel test |
| VR-09 | Strong 3D depth during rotation and interaction | Visual review at multiple angles |
| VR-10 | Responsive visual consistency across documented widths | Responsive screenshot matrix |

## Animation requirements (AR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| AR-01 | Continuous automatic rotation using elapsed time | Time-based position assertion |
| AR-02 | Smooth rotation speed changes without orientation jumps | Continuity test |
| AR-03 | Configurable rotation direction with continuity | Continuity test |
| AR-04 | Pulsating node brightness/glow | Shader uniform/time test |
| AR-05 | Decorative node movement with deterministic paths | Determinism test |
| AR-06 | Connection intensity animation | Time-based assertion |
| AR-07 | Traveling highlights along real connection curves | Path-following test |
| AR-08 | Data particle trails | Visual + animation test |
| AR-09 | Optional continent twinkle | Toggle test |
| AR-10 | Damped mouse and touch interaction | Input simulation test |
| AR-11 | Smooth automatic rotation resumption after interaction | Post-input continuity test |
| AR-12 | Pause and resume all animations | State test |
| AR-13 | Camera reset | State test |
| AR-14 | Respect explicit reduced-motion preference | Media-query simulation test |

## Geographic requirements (GR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| GR-01 | Use Natural Earth land/coastline source with version tracking | Source manifest check |
| GR-02 | Verify primary-source license before redistribution | License evidence record |
| GR-03 | Handle polygon, multipolygon and hole topology | Geometry unit tests |
| GR-04 | Normalize longitude and validate latitude | Coordinate unit tests |
| GR-05 | Handle antimeridian crossings | Coordinate regression tests |
| GR-06 | Include polar regions and major islands | Geographic regression tests |
| GR-07 | Deterministic spherical sampling with fixed seeds | Reproducibility test |
| GR-08 | Latitude-density correction to avoid polar clustering | Distribution test |
| GR-09 | Land-containment testing for sampled points | Point-in-polygon test |
| GR-10 | Compact typed-array offline geographic assets | Asset size/integrity test |
| GR-11 | Reproducible preprocessing pipeline | Rebuild hash comparison |
| GR-12 | No random ellipses or invented continent shapes | Design review |

## Network requirements (NR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| NR-01 | Geographic nodes anchored to valid coordinates | Coordinate anchoring test |
| NR-02 | Decorative nodes with bounded movement | Determinism test |
| NR-03 | User-defined custom nodes with validation | Validation test |
| NR-04 | Bounded nearest-neighbor topology generation | Degree-bound test |
| NR-05 | Triangular and polygonal structures | Topology graph test |
| NR-06 | Elevated arc and surface-following paths | Path geometry test |
| NR-07 | Shared deterministic path calculation for nodes/connections/particles | Synchronization test |
| NR-08 | Handle duplicate, antipodal and invalid endpoints | Edge-case unit tests |
| NR-09 | Custom user topology | Validation/render test |
| NR-10 | Configurable thickness, glow and intensity | Config assertion + visual review |

## Integration requirements (IR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| IR-01 | Vanilla JavaScript consumption | Independent example app |
| IR-02 | TypeScript consumption with declarations | Type-check example |
| IR-03 | React standalone component | React integration test |
| IR-04 | Scene-only R3F adapter with no nested Canvas | Canvas count assertion |
| IR-05 | Next.js client-component compatibility | Example build |
| IR-06 | Existing Three.js scene injection | Integration test |
| IR-07 | No duplicate Three.js runtime | Bundle dependency inspection |
| IR-08 | Transparent background in host page layout | Pixel alpha test |
| IR-09 | Container-based sizing and live resize | Resize test |
| IR-10 | WebGL context recovery | Context loss/restoration test |
| IR-11 | Portfolio-compatible dependency versions | Compatibility matrix check |
| IR-12 | Portfolio integration only after Phase 21 approval | Process check |

## Performance requirements (PR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| PR-01 | Batched draw calls for all layers | Draw-call measurement |
| PR-02 | GPU-driven animation | CPU/GPU profiling |
| PR-03 | Typed arrays and cached geographic data | Heap/attribute inspection |
| PR-04 | Bounded particle/node/connection counts | Config limit test |
| PR-05 | Measured cold and warm initialization | Benchmark record |
| PR-06 | Measured frame-time percentiles | Benchmark record |
| PR-07 | Explicit quality presets (low/balanced/high/ultra/custom) | Config test |
| PR-08 | No mobile-width-only quality downgrade | Responsive config assertion |
| PR-09 | No unsupported FPS guarantee | Documentation review |
| PR-10 | Memory stable after disposal | Heap comparison |
| PR-11 | Multiple instances within measured budgets | Multi-instance benchmark |
| PR-12 | Appropriate device pixel ratio handling | Renderer config test |

## Security requirements (SR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| SR-01 | No telemetry, analytics or tracking | Source/dependency audit |
| SR-02 | No mandatory external services or keys | Offline test |
| SR-03 | No runtime code evaluation | Source audit |
| SR-04 | No untrusted shader execution | Source audit |
| SR-05 | Validate all user configuration | Validation tests |
| SR-06 | Bound custom network data counts | Limit tests |
| SR-07 | Safe WebGL failure handling | Failure simulation |
| SR-08 | Dependency security audit | Audit report |
| SR-09 | Secret-free public repository | Scan in CI |
| SR-10 | License compliance for bundled assets | Asset register check |

## Testing requirements (TR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| TR-01 | Unit tests for coordinate and topology logic | Unit suite |
| TR-02 | Integration tests for engine and adapters | Integration suite |
| TR-03 | Browser rendering and animation tests | Playwright suite |
| TR-04 | Responsive matrix tests | Playwright viewport matrix |
| TR-05 | Visual regression with deterministic config | Screenshot comparison |
| TR-06 | Owner visual acceptance before release | Phase 19 sign-off |
| TR-07 | Lifecycle and disposal tests | Unit/browser tests |
| TR-08 | No fabricated evidence | Report review |
| TR-09 | Stable test IDs mapped to requirements | Register consistency check |
| TR-10 | WebGL recovery tests | Browser simulation |

## Distribution requirements (DR)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| DR-01 | ESM exports with TypeScript declarations | Package build check |
| DR-02 | Core and React entry points | Exports map check |
| DR-03 | Three.js externalized | Bundle inspection |
| DR-04 | React optional for vanilla consumers | Dependency graph check |
| DR-05 | Tree-shaking friendly | sideEffects declaration |
| DR-06 | Bundled offline geographic assets | Package contents check |
| DR-07 | LICENSE and README included | npm pack check |
| DR-08 | npm pack verification | Pack/inspect test |
| DR-09 | Independent installation verification | Example installs |
| DR-10 | Publication only with owner approval | Process check |

## Animated space background requirements (D-17 — APPROVED, implementation Phase 06)

| ID | Requirement | Acceptance mechanism |
|---|---|---|
| VR-11 | Genuine animated star field, not a static image | Browser frame comparison |
| VR-12 | Multiple depth layers where visually appropriate | Visual review + layer evidence |
| VR-13 | Configurable star density, movement speed and colors | Config contract + tests |
| VR-14 | Optional galaxy-like illumination | Toggle test |
| VR-15 | Earth works with built-in, transparent or consumer-owned background | Integration tests |
| AR-19 | Background animation independent of Earth rotation | State test |
| IR-13 | Background remains optional and hosting-independent | Dependency audit + integration fixture |
| PR-13 | Background resource budget documented and measured | Performance measurement |
| DR-11 | Background entry/config exported without forcing runtime use | Export test |

Architecture and configuration boundaries were established in Phase 05; actual shader-based background rendering with 3 depth layers, configurable density/speed/colors, galaxy illumination, counter-rotation for independence, reduced-motion and transparent/consumer modes was implemented and verified in Phase 06 (see `docs/Reports/PHASE_06_REPORT.md`). These IDs are appended, never renumbered.

## Acceptance criteria and project completion definition

A phase is accepted when its mapped requirements pass their acceptance mechanisms, its documentation and README are updated, verification evidence is recorded (PASS/FAIL/BLOCKED/NOT RUN/NOT APPLICABLE), and the phase commit is pushed and synchronized. The project is complete when Phases 02–19 are verified, owner visual acceptance is granted, and Phase 20/21 approvals are obtained where applicable. Documentation of a requirement is never evidence of its implementation.
