# MASTER_FEATURE_REGISTER.md

Complete feature inventory. Every feature is **NOT STARTED** unless a phase report records implementation. Requirement IDs reference `docs/MASTER_PROJECT_REQUIREMENTS.md`; test references are mapped in `docs/TEST_CASE_REGISTER.md`. Priority: P0 (core), P1 (important), P2 (enhancement).

## Phase 03 implementation status (D-15/D-16)

Implemented at engine level (no public API yet): F-001 genuine 3D globe, F-003 ocean sphere, F-009 continent particles, F-017 geographic gradients, F-021/F-022 geographic and decorative nodes, F-024/F-025 node glow and pulse, F-027 controlled decorative movement, F-029 deterministic placement, F-030 node validation, F-032/F-033 curved and elevated connections, F-034/F-035 triangles and polygons, F-038 connection intensity animation, F-040/F-050 endpoint synchronization, F-041 bounded topology, F-042 batched geometry, F-043/F-044/F-046 traveling particles and trails, F-047/F-049 transmission config and path following. F-002 radius and F-006 transparency are configurable in the engine. Remaining features (public presets, camera controls, React adapters, final demo, atmosphere) stay NOT STARTED. See `docs/Reports/PHASE_03_FINAL_REPORT.md`.

## Phase 07 implementation status

Verified: F-099 public entry points and declarations corrected (ESM JS + `.d.ts` for core/vanilla/react/scene-only; bundled geographic asset subpath), production library build into `dist/`, distributable tarball with 54 files, independent core-only/vanilla/React/R3F/Next.js consumers installed from the tarball, F-090 WebGL context restoration verified in headless Chromium (test unskipped), hardware GPU rendering measured on AMD Radeon D3D11, cross-browser WebGL 2 verification, resource lifecycle stress test, premium demo final review and Phase 07 visual evidence. Next.js requires documented `transpilePackages` + R3F alias config (I-015 resolved with evidence). Owner visual acceptance (I-001) remains an owner gate.

## Phase 06 implementation status

Implemented (verified in clean checkout and CI correction report): VR-11 background configuration contract, VR-12 configurable star density/depth layers, VR-13 configurable colors/movement speed, VR-14 galaxy illumination, VR-15 reduced-motion and enable/disable, VR-16 transparent/consumer modes, AR-19 independent background animation, IR-13 shared frame-update integration, PR-13 bounded star resource budget, DR-11 premium interactive demo with full control panel, FR-06/FR-07 resource ownership and independent instances. All Phase 05/06 TypeScript diagnostics resolved under strict settings; `npm run verify` added as mandatory pre-push gate.

## Phase 05 implementation status

Implemented: F-073 typed config, F-074 runtime updates, F-075 custom palettes, F-076 custom network data, F-077 quality presets, F-078 validation, F-079 default config, F-080 config reset, F-082 vanilla API, F-083 TypeScript API, F-084 React standalone, F-085 R3F scene-only, F-088 ownership, F-089 disposal, F-090 WebGL recovery, F-091 responsive containers, F-092 reduced motion, F-098 API docs, F-099 npm-ready entry points (source-level). F-086 existing Canvas integration verified via fixture; F-087 Next.js fixture source only (build not run). F-093…F-097 final demo remain Phase 06. New background IDs VR-11…VR-15/AR-19/IR-13/PR-13/DR-11 are documented configuration boundaries only; rendering is Phase 06.

## Phase 04 implementation status

Implemented at engine level: F-051/F-052 atmosphere glow and Fresnel effect, F-053 ocean shading refinement, F-054 depth enhancement, F-062 automatic rotation, F-063 mouse drag, F-064 touch drag, F-065 rotation damping, F-066 rotation resumption, F-067/F-068 speed and direction changes, F-070 camera/orientation reset, F-072 programmatic rotation state, partial F-092 reduced-motion support. F-069 optional zoom, public controls API and full Phase 05/06 features remain NOT STARTED. No feature ID was renumbered.

## Phase 02 supporting implementation (no rendering features complete)

The following features have **utility-level implementation only**; their rendering/user-facing behavior remains NOT STARTED: F-004 (coordinate convention), F-013 (antimeridian utility), F-014 (deterministic sampling + generated asset), F-018 (coordinate conversion), F-019 (latitude-density correction), F-020 (coordinate validation). F-009 (continent particles) remains NOT STARTED: only candidate classification and a particle asset exist, not rendered particles. No node, connection, transmission, atmosphere, interaction, adapter or demo feature is implemented.

## Globe foundation

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-001 | Genuine 3D globe | Real-time WebGL sphere, no static substitute | FR-01, VR-01 | 04 | — | P0 | Canvas frame changes | See register | NOT STARTED |
| F-002 | Configurable radius | Globe radius setting | FR-05, VR-01 | 04 | F-001 | P0 | Config affects geometry | See register | NOT STARTED |
| F-003 | Ocean sphere | Dark spherical foundation | VR-01 | 04 | F-001 | P0 | Visual + depth test | See register | NOT STARTED |
| F-004 | Geographic orientation | Consistent lon/lat convention | GR-04 | 03 | — | P0 | Coordinate tests | See register | NOT STARTED |
| F-005 | Camera framing | Default composition and limits | IR-09 | 04, 10 | F-001 | P0 | Visual review | See register | NOT STARTED |
| F-006 | Transparent background | Alpha-preserving render path | VR-08, IR-08 | 04 | F-001 | P0 | Alpha pixel test | See register | NOT STARTED |
| F-007 | Configurable scene positioning | Consumer-controlled placement | FR-12 | 11 | F-001 | P1 | Injection test | See register | NOT STARTED |
| F-008 | Multiple instances | Independent globe instances | FR-07, PR-11 | 11 | F-001 | P1 | Multi-instance test | See register | NOT STARTED |

## Geographic rendering

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-009 | Accurate continent particles | Sampled land points from Natural Earth | VR-02, GR-09 | 04, 05 | F-004 | P0 | Geographic regression | See register | NOT STARTED |
| F-010 | Coastline fidelity | Shape fidelity at chosen resolution | GR-01, VR-02 | 05 | F-009 | P0 | Visual + geometry test | See register | NOT STARTED |
| F-011 | Island representation | Major islands included | GR-06 | 05 | F-009 | P1 | Regression test | See register | NOT STARTED |
| F-012 | Polar regions | Antarctica and polar coverage | GR-06 | 05 | F-009 | P1 | Regression test | See register | NOT STARTED |
| F-013 | Antimeridian handling | Split crossing polygons | GR-05 | 03 | F-004 | P0 | Coordinate regression | See register | NOT STARTED |
| F-014 | Deterministic sampling | Reproducible seeds | GR-07 | 03 | F-004 | P0 | Reproducibility test | See register | NOT STARTED |
| F-015 | Particle density control | Configurable count | FR-05, PR-04 | 05 | F-009 | P1 | Config test | See register | NOT STARTED |
| F-016 | Particle size control | Configurable size | VR-03 | 05 | F-009 | P1 | Visual test | See register | NOT STARTED |
| F-017 | Geographic color gradients | Cyan→blue→violet→magenta | VR-03 | 05 | F-009 | P0 | Preset assertion | See register | NOT STARTED |
| F-018 | Coordinate conversion | lon/lat ↔ vector utilities | GR-04 | 03 | F-004 | P0 | Unit tests | See register | NOT STARTED |
| F-019 | Latitude-density correction | Avoid polar clustering | GR-08 | 03 | F-018 | P0 | Distribution test | See register | NOT STARTED |
| F-020 | Geographic coordinate validation | Range checking | GR-04, SR-05 | 03 | F-018 | P0 | Validation tests | See register | NOT STARTED |

## Network nodes

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-021 | Geographic nodes | Nodes anchored to coordinates | NR-01 | 06 | F-018 | P0 | Anchoring test | See register | NOT STARTED |
| F-022 | Decorative nodes | Bounded controlled movement | NR-02, AR-05 | 06 | F-021 | P0 | Determinism test | See register | NOT STARTED |
| F-023 | Custom user nodes | Validated consumer nodes | NR-03 | 12 | F-021 | P1 | Validation test | See register | NOT STARTED |
| F-024 | Node glow | Shader-based glow | VR-04 | 06 | F-021 | P0 | Visual review | See register | NOT STARTED |
| F-025 | Node pulsing | Shader pulse phase | AR-04 | 06 | F-024 | P0 | Time assertion | See register | NOT STARTED |
| F-026 | Node size variation | Per-node size attribute | VR-04 | 06 | F-021 | P1 | Visual review | See register | NOT STARTED |
| F-027 | Node movement config | Optional movement per node | AR-05, FR-05 | 06 | F-022 | P1 | Toggle test | See register | NOT STARTED |
| F-028 | Node visibility controls | Show/hide categories | FR-05 | 12 | F-021 | P2 | Toggle test | See register | NOT STARTED |
| F-029 | Deterministic node placement | Fixed seed placement | GR-07 | 06 | F-014 | P0 | Reproducibility test | See register | NOT STARTED |
| F-030 | Node configuration validation | Counts and coordinates | SR-06 | 06 | F-020 | P0 | Validation tests | See register | NOT STARTED |
| F-031 | Node position sharing | Shared deterministic positions | NR-07 | 07 | F-021 | P0 | Sync test | See register | NOT STARTED |

## Network connections

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-032 | Curved geographic connections | Great-circle-like paths | NR-06 | 07 | F-031 | P0 | Path test | See register | NOT STARTED |
| F-033 | Elevated connections | Arc height configuration | NR-06 | 07 | F-032 | P0 | Geometry test | See register | NOT STARTED |
| F-034 | Triangular structures | Bounded triangle topology | NR-05 | 07 | F-032 | P1 | Graph test | See register | NOT STARTED |
| F-035 | Polygonal structures | Bounded polygon topology | NR-05 | 07 | F-032 | P1 | Graph test | See register | NOT STARTED |
| F-036 | Connection thickness control | Ribbon/shader line width | NR-10 | 07 | F-032 | P1 | Visual test | See register | NOT STARTED |
| F-037 | Connection glow | Additive glow | VR-05 | 07 | F-036 | P0 | Visual review | See register | NOT STARTED |
| F-038 | Connection intensity animation | Time-driven brightness | AR-06 | 07 | F-037 | P0 | Time assertion | See register | NOT STARTED |
| F-039 | Custom connections | Consumer-defined topology | NR-09 | 12 | F-032 | P1 | Validation test | See register | NOT STARTED |
| F-040 | Dynamic endpoint synchronization | Moving endpoints update paths | NR-07 | 07 | F-027, F-032 | P0 | Sync test | See register | NOT STARTED |
| F-041 | Bounded topology | Nearest-neighbor limits | NR-04 | 07 | F-021 | P0 | Degree-bound test | See register | NOT STARTED |
| F-042 | Batched connection geometry | Single batched draw | PR-01 | 07 | F-032 | P0 | Draw-call test | See register | NOT STARTED |

## Data transmission

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-043 | Traveling data particles | Move along real curves | AR-07, VR-06 | 08 | F-032 | P0 | Path test | See register | NOT STARTED |
| F-044 | Directional movement | Source→target direction | AR-07 | 08 | F-043 | P0 | Direction test | See register | NOT STARTED |
| F-045 | Bidirectional movement | Both directions optional | AR-07 | 08 | F-043 | P2 | Direction test | See register | NOT STARTED |
| F-046 | Light trails | Head/tail gradient | AR-08, VR-06 | 08 | F-043 | P0 | Visual test | See register | NOT STARTED |
| F-047 | Transmission speed config | Speed/duration control | FR-05 | 08 | F-043 | P0 | Config test | See register | NOT STARTED |
| F-048 | Transmission density config | Particle count limits | PR-04 | 08 | F-043 | P1 | Config test | See register | NOT STARTED |
| F-049 | Connection-aware paths | Particles follow actual curves | NR-07 | 08 | F-032 | P0 | Sync test | See register | NOT STARTED |
| F-050 | Synchronized moving endpoints | Endpoints and particles agree | NR-07 | 08 | F-040 | P0 | Sync test | See register | NOT STARTED |

## Atmosphere and appearance

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-051 | Atmospheric glow | Luminous shell | VR-07 | 09 | F-001 | P0 | Visual review | See register | NOT STARTED |
| F-052 | Fresnel effect | Rim-light shader | VR-07 | 09 | F-051 | P0 | Visual review | See register | NOT STARTED |
| F-053 | Dark ocean appearance | Ocean color/opacity config | VR-01 | 09 | F-003 | P0 | Visual review | See register | NOT STARTED |
| F-054 | Depth enhancement | Layered depth cues | VR-09 | 09 | F-003 | P1 | Visual review | See register | NOT STARTED |
| F-055 | Color palette config | Customizable palette | FR-05, VR-03 | 12 | F-017 | P0 | Config test | See register | NOT STARTED |
| F-056 | Glow intensity config | Atmosphere and node glow | FR-05 | 12 | F-051 | P1 | Config test | See register | NOT STARTED |
| F-057 | Opacity config | Layer opacity controls | VR-08 | 12 | F-003 | P1 | Config test | See register | NOT STARTED |
| F-058 | Reference Network preset | Provisional reference colors | VR-03 | 12 | F-055 | P1 | Owner acceptance | See register | NOT STARTED |
| F-059 | Cyber Cyan preset | Proposed preset | VR-03 | 12 | F-055 | P2 | Preset test | See register | NOT STARTED |
| F-060 | Violet / Emerald / Monochrome presets | Proposed presets | VR-03 | 12 | F-055 | P2 | Preset tests | See register | NOT STARTED |
| F-061 | Optional twinkle | Continent twinkle toggle | AR-09 | 12 | F-009 | P2 | Toggle test | See register | NOT STARTED |

## Interaction

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-062 | Automatic rotation | Continuous elapsed-time rotation | AR-01 | 10 | F-001 | P0 | Time assertion | See register | NOT STARTED |
| F-063 | Mouse drag rotation | Pointer interaction | AR-10 | 10 | F-062 | P0 | Input test | See register | NOT STARTED |
| F-064 | Touch drag rotation | Touch interaction | AR-10 | 10 | F-062 | P0 | Touch test | See register | NOT STARTED |
| F-065 | Rotation damping | Smooth inertia | AR-10 | 10 | F-063 | P0 | Input test | See register | NOT STARTED |
| F-066 | Rotation resumption | Smooth auto-return | AR-11 | 10 | F-063 | P0 | Continuity test | See register | NOT STARTED |
| F-067 | Rotation speed config | Continuous speed changes | AR-02 | 10 | F-062 | P0 | Continuity test | See register | NOT STARTED |
| F-068 | Rotation direction config | Continuous direction changes | AR-03 | 10 | F-062 | P0 | Continuity test | See register | NOT STARTED |
| F-069 | Optional zoom | Wheel/pinch zoom | IR-09 | 10 | F-005 | P2 | Input test | See register | NOT STARTED |
| F-070 | Camera reset | Reset to default framing | AR-13 | 10 | F-005 | P1 | State test | See register | NOT STARTED |
| F-071 | Pause and resume | Freeze/restore all animations | AR-12 | 10 | F-062 | P0 | State test | See register | NOT STARTED |
| F-072 | Programmatic camera control | Consumer-driven camera API | FR-12 | 11 | F-005 | P2 | API test | See register | NOT STARTED |

## Public customization

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-073 | Typed configuration | Strongly typed config object | FR-04 | 11 | — | P0 | Type-check test | See register | NOT STARTED |
| F-074 | Runtime config updates | Update without rebuild | FR-05 | 12 | F-073 | P0 | Object identity test | See register | NOT STARTED |
| F-075 | Custom color presets | Consumer palette | VR-03 | 12 | F-055 | P1 | Config test | See register | NOT STARTED |
| F-076 | Custom network data | Nodes/connections input | NR-03, NR-09 | 12 | F-023 | P1 | Validation test | See register | NOT STARTED |
| F-077 | Quality presets | Low/balanced/high/ultra/custom | PR-07 | 12 | F-073 | P0 | Config test | See register | NOT STARTED |
| F-078 | Configuration validation | Ranges and relationships | FR-09 | 11 | F-073 | P0 | Validation suite | See register | NOT STARTED |
| F-079 | Default configuration export | Exported defaults | FR-08 | 11 | F-073 | P0 | Export test | See register | NOT STARTED |
| F-080 | Configuration reset | Restore defaults | FR-05 | 12 | F-079 | P1 | State test | See register | NOT STARTED |
| F-081 | Unknown property handling | Documented rejection/ignore | FR-09 | 11 | F-073 | P1 | Validation test | See register | NOT STARTED |

## Integration and lifecycle

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-082 | Vanilla JS API | Core consumption | IR-01 | 11 | F-004 | P0 | Example app | See register | NOT STARTED |
| F-083 | TypeScript API | Declarations and types | IR-02 | 11 | F-082 | P0 | Type-check example | See register | NOT STARTED |
| F-084 | React standalone component | Owned renderer adapter | IR-03 | 11 | F-083 | P1 | React test | See register | NOT STARTED |
| F-085 | React scene-only component | No nested Canvas | IR-04 | 11 | F-083 | P0 | Canvas count test | See register | NOT STARTED |
| F-086 | Existing R3F Canvas integration | Scene injection | IR-04, IR-06 | 11 | F-085 | P0 | Integration test | See register | NOT STARTED |
| F-087 | Next.js client compatibility | Client boundary example | IR-05 | 17 | F-084 | P2 | Example build | See register | NOT STARTED |
| F-088 | Renderer ownership boundaries | Explicit ownership | FR-12 | 11 | F-003 | P0 | Ownership test | See register | NOT STARTED |
| F-089 | Resource disposal | Dispose owned resources | FR-06 | 11 | F-088 | P0 | Heap/component test | See register | NOT STARTED |
| F-090 | WebGL context recovery | Loss/restoration handling | IR-10, SR-07 | 13 | F-088 | P0 | Browser simulation | See register | NOT STARTED |
| F-091 | Responsive container observation | Live resize | IR-09 | 13 | F-005 | P0 | Resize test | See register | NOT STARTED |
| F-092 | Reduced-motion support | Respect explicit preference | AR-14 | 13 | F-071 | P0 | Media-query test | See register | NOT STARTED |

## Developer experience

| ID | Name | Description | Req | Phase | Dependencies | Pri | Acceptance | Test refs | Status |
|---|---|---|---|---|---|---|---|---|---|
| F-093 | Interactive demonstration | Standalone demo app | TR-03 | 14 | F-084 | P1 | Demo build | See register | NOT STARTED |
| F-094 | Live configuration playground | Live controls | FR-05 | 14 | F-093 | P1 | Interaction test | See register | NOT STARTED |
| F-095 | Configuration export | Copy config | FR-08 | 14 | F-094 | P2 | UI test | See register | NOT STARTED |
| F-096 | React usage example | Documented snippet | DR-09 | 14 | F-084 | P1 | Example review | See register | NOT STARTED |
| F-097 | Vanilla usage example | Documented snippet | DR-09 | 14 | F-082 | P1 | Example review | See register | NOT STARTED |
| F-098 | API documentation | Public API reference | DR-01 | 17 | F-073 | P1 | Doc review | See register | NOT STARTED |
| F-099 | npm-ready package | Package with exports | DR-01…DR-07 | 17 | F-083 | P0 | npm pack | See register | NOT STARTED |
| F-100 | Independent install verification | Install into example apps | DR-09 | 17 | F-099 | P0 | Install test | See register | NOT STARTED |
