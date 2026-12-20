# TEST_CASE_REGISTER.md

Stable test cases. Requirement IDs: `docs/MASTER_PROJECT_REQUIREMENTS.md`. Feature IDs: `docs/MASTER_FEATURE_REGISTER.md`. Animation IDs: `docs/ANIMATION_MASTER_SPECIFICATION.md`.

## Phase 02 execution results (verified)

Command evidence: `npm test` (25 unit + 2 integration passed), `npm run test:e2e` (1 Chromium smoke passed), `npm run geo:verify` (PASS), deterministic regeneration hash comparison, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`.

| Test ID | Result | Evidence / scope |
|---|---|---|
| TC-001 | PASS | `normalizeLongitude` boundary and wrap cases |
| TC-002 | PASS | latitude validation, NaN/Infinity rejection |
| TC-003 | PASS | geographic-to-Cartesian conversions |
| TC-005 | PASS | Polygon/MultiPolygon parsing (1,421 polygons) |
| TC-006 | PASS | interior hole exclusion |
| TC-007 | PASS | antimeridian-crossing ring test |
| TC-008 | PASS | land containment (unit + representative real locations) |
| TC-009 | PASS | seeded generator reproducibility |
| TC-010 | PASS | polar/equatorial distribution check (sampling utility) |
| TC-011 | PASS | disconnected island containment |
| TC-012 | PASS | polar inclusion; generated latitude range -89.50..83.39 |
| TC-013 | PASS | repeated generation produced identical SHA-256 |
| TC-014 | PASS | asset checksum and manifest validation |
| TC-015 | PASS | generated from Natural Earth polygons; no invented shapes |
| TC-016 | PASS | primary-source public-domain evidence recorded |
| TC-017 | PASS | geographic round trips |
| TC-019 | PASS | measured asset size 720,000 bytes |
| TC-020 | PASS | local typed-array load, no network |
| TC-069 | PASS | browser console error collection in smoke test |
| TC-087 | PASS | repository secret-pattern scan |
| TC-094 | PASS | declaration generation and type checking |
| TC-101 | PASS | missing source acquired from pinned URL via injected fetcher |
| TC-102 | PASS | existing verified source reused without network |
| TC-103 | PASS | checksum mismatch rejected; no source file written |
| TC-104 | PASS | corrupted/incomplete existing source replaced and verified |
| TC-105 | PASS | repo root resolved from module URL, not `process.cwd()` |
| TC-106 | PASS | missing tracked source lock produces clear error |
| TC-107 | PASS | wrong feature count rejected by byte validation |
| TC-108 | PASS | clock unit suite |
| TC-109 | PASS | config validation unit suite |
| TC-110 | PASS | path evaluator unit suite |
| TC-111 | PASS | motion determinism unit suite |
| TC-112 | PASS | node generator unit suite |
| TC-113 | PASS | topology unit suite |
| TC-114 | PASS | resource manager unit suite |
| TC-115 | PASS | Playwright WebGL 2/shader/renderer assertions |
| TC-116 | PASS | canvas pixel comparison at fixed times 1 and 5 |
| TC-117 | PASS | browser pause/resume continuity |
| TC-118 | PASS | six viewport screenshots |
| TC-119 | PASS | four layer screenshots |
| TC-120 | PASS | six independent viewport tests with WebGL, overflow and screenshot assertions; CI run 50503266956 success |
| TC-121 | PASS | browser atmosphere on/off screenshot comparison |
| TC-122 | PASS | quaternion assertions across frames and direction reversal |
| TC-123 | PASS | mouse drag state INTERACTING and resume |
| TC-124 | PASS | synthetic touch pointer events and cancellation |
| TC-125 | PASS | pause/reset browser assertions |
| TC-126 | PASS | reduced-motion browser context |
| TC-127 | PASS | dispose with no page errors |
| TC-128 | PASS | public config defaults, preset and quality merging |
| TC-129 | PASS | invalid preset/quality/color/camera rejection |
| TC-130 | PASS | custom palette override and config immutability |
| TC-131 | PASS | custom node and connection validation |
| TC-132 | PASS | independent engines and idempotent disposal |
| TC-133 | PASS | quality density without source asset mutation |
| TC-134 | PASS | vanilla standalone fixture mount and controls |
| TC-135 | PASS | React Strict Mode single Canvas |
| TC-136 | PASS | R3F scene-only Canvas reuse |
| TC-137 | PASS | multiple instances and selective disposal |
| TC-138 | PASS | WebGL loss and restoration preserve state (extension instance retained) |
| TC-139 | PASS | transparent background integration |
| TC-140 | PASS | responsive container resize |
| TC-141 | PASS | full 19-width responsive matrix |
| TC-142 | PASS | background config defaults, partial merge and validation |
| TC-143 | PASS | invalid background density, speed, mode, colors and flags rejected |
| TC-144 | PASS | star field enable/disable and transparent/consumer modes |
| TC-145 | PASS | star density scales count and resources are owned |
| TC-146 | PASS | multiple depth layers with parallax attributes |
| TC-147 | PASS | shader uniforms advance independently of Earth rotation |
| TC-148 | PASS | reduced motion freezes background animation |
| TC-149 | PASS | independent instances and idempotent disposal with background |
| TC-150 | PASS | rendered star field animates without Earth rotation (screenshots) |
| TC-151 | PASS | custom star colors, density and galaxy change rendered output |
| TC-152 | PASS | transparent background with stars enabled |
| TC-153 | PASS | consumer-owned background disables built-in stars |
| TC-154 | PASS | premium demo controls, keyboard access and config copy |
| TC-155 | PASS | premium demo integration examples and reduced motion |
| TC-156 | PASS | tarball contents and geographic asset inclusion |
| TC-157 | PASS | strict NodeNext declaration resolution from installed tarball |
| TC-158 | PASS | core-only consumer creation, asset loading and disposal |
| TC-159 | PASS | vanilla consumer production build and browser rendering |
| TC-160 | PASS | React consumer StrictMode, remount and single canvas |
| TC-161 | PASS | R3F consumer Canvas reuse and independent Earth disposal |
| TC-162 | PASS | Next.js production build, server startup and browser rendering |
| TC-163 | PASS | WebGL context loss and restoration in headless Chromium |
| TC-164 | PASS | cross-browser WebGL 2 rendering (Chromium, Firefox, WebKit) |
| TC-165 | PASS | hardware-accelerated in-app rendering evidence |
| TC-166 | PASS | 60-cycle resource stability stress test |
| TC-167 | PASS | performance measurements across presets |
| TC-168 | PASS | Phase 07 visual evidence inventory |

All other test IDs remain **NOT RUN** (notably TC-004 great-circle interpolation, TC-018 bulk validation, all rendering/animation/integration cases). No rendering or animation test is claimed passed. TC-101…TC-107 were appended during the Phase 02 CI correction; their purpose is clean-checkout source provisioning regression coverage.

## Geography and coordinates

| ID | Test | Req | Feature | Phase | Status |
|---|---|---|---|---|---|
| TC-001 | Longitude normalization at boundaries and antimeridian | GR-04 | F-004, F-013 | 03 | NOT RUN |
| TC-002 | Latitude validation and pole handling | GR-04 | F-020 | 03 | NOT RUN |
| TC-003 | lon/lat to vector conversion consistency | GR-04 | F-018 | 03 | NOT RUN |
| TC-004 | Great-circle interpolation correctness | GR-04, NR-06 | F-032 | 03 | NOT RUN |
| TC-005 | Polygon and multipolygon parsing | GR-03 | F-009 | 03 | NOT RUN |
| TC-006 | Polygon hole handling | GR-03 | F-009 | 03 | NOT RUN |
| TC-007 | Antimeridian-crossing split | GR-05 | F-013 | 03 | NOT RUN |
| TC-008 | Land containment point test | GR-09 | F-009 | 03 | NOT RUN |
| TC-009 | Deterministic sampling reproducibility | GR-07 | F-014 | 03 | NOT RUN |
| TC-010 | Latitude-density distribution check | GR-08 | F-019 | 03 | NOT RUN |
| TC-011 | Island inclusion regression | GR-06 | F-011 | 03 | NOT RUN |
| TC-012 | Polar inclusion regression | GR-06 | F-012 | 03 | NOT RUN |
| TC-013 | Rebuild hash reproducibility | GR-11 | F-014 | 03 | NOT RUN |
| TC-014 | Asset checksum verification | GR-10 | F-014 | 03 | NOT RUN |
| TC-015 | No invented-shape review | GR-12 | F-009 | 03 | NOT RUN |
| TC-016 | Source/license evidence recorded | GR-02, SR-10 | F-009 | 03 | NOT RUN |
| TC-017 | Coordinate round-trip precision | GR-04 | F-018 | 03 | NOT RUN |
| TC-018 | Bulk coordinate input validation | GR-04, SR-05 | F-020 | 03 | NOT RUN |
| TC-019 | Geographic asset size measurement | PR-03 | F-014 | 03 | NOT RUN |
| TC-020 | Offline asset load | SR-02 | F-014 | 03 | NOT RUN |

## Configuration

| ID | Test | Req | Feature | Phase | Status |
|---|---|---|---|---|---|
| TC-021 | Default config export | FR-08 | F-079 | 11 | NOT RUN |
| TC-022 | Partial config merge | FR-04 | F-073 | 11 | NOT RUN |
| TC-023 | Numeric range validation | FR-09 | F-078 | 11 | NOT RUN |
| TC-024 | Coordinate validation in config | GR-04 | F-078 | 11 | NOT RUN |
| TC-025 | Enum and color validation | FR-09 | F-078 | 11 | NOT RUN |
| TC-026 | Unknown property handling | FR-09 | F-081 | 11 | NOT RUN |
| TC-027 | Count limit enforcement | SR-06 | F-078 | 11 | NOT RUN |
| TC-028 | Runtime update without rebuild | FR-05 | F-074 | 12 | NOT RUN |
| TC-029 | Preset export and application | FR-08 | F-058…F-060 | 12 | NOT RUN |
| TC-030 | Config reset | FR-05 | F-080 | 12 | NOT RUN |

## Animation (A-01…A-18 mapping)

| ID | Animation ID | Test | Req | Phase | Status |
|---|---|---|---|---|---|
| TC-031 | A-01 | Continuous time-based rotation | AR-01 | 10 | NOT RUN |
| TC-032 | A-02 | Speed change continuity | AR-02 | 10 | NOT RUN |
| TC-033 | A-03 | Direction change continuity | AR-03 | 10 | NOT RUN |
| TC-034 | A-04 | Node pulse timing | AR-04 | 06 | NOT RUN |
| TC-035 | A-05 | Node glow variation | VR-04 | 06 | NOT RUN |
| TC-036 | A-06 | Decorative node determinism | AR-05 | 06 | NOT RUN |
| TC-037 | A-07 | Connection intensity animation | AR-06 | 07 | NOT RUN |
| TC-038 | A-08 | Connection glow animation | AR-06 | 07 | NOT RUN |
| TC-039 | A-09 | Particle path following | AR-07 | 08 | NOT RUN |
| TC-040 | A-10 | Trail rendering | AR-08 | 08 | NOT RUN |
| TC-041 | A-11 | Atmosphere animation toggle | VR-07 | 09 | NOT RUN |
| TC-042 | A-12 | Continent twinkle toggle | AR-09 | 12 | NOT RUN |
| TC-043 | A-13 | Mouse drag rotation | AR-10 | 10 | NOT RUN |
| TC-044 | A-14 | Touch drag rotation | AR-10 | 10 | NOT RUN |
| TC-045 | A-15 | Rotation damping | AR-10 | 10 | NOT RUN |
| TC-046 | A-16 | Auto-rotation resumption | AR-11 | 10 | NOT RUN |
| TC-047 | A-17 | Camera reset | AR-13 | 10 | NOT RUN |
| TC-048 | A-18 | Pause/resume phase continuity | AR-12 | 10 | NOT RUN |

## Network

| ID | Test | Req | Feature | Phase | Status |
|---|---|---|---|---|---|
| TC-049 | Degree bound enforcement | NR-04 | F-041 | 07 | NOT RUN |
| TC-050 | Total connection bound | PR-04 | F-041 | 07 | NOT RUN |
| TC-051 | Deterministic topology | GR-07 | F-029 | 07 | NOT RUN |
| TC-052 | Triangle topology | NR-05 | F-034 | 07 | NOT RUN |
| TC-053 | Polygon topology | NR-05 | F-035 | 07 | NOT RUN |
| TC-054 | Elevated arc geometry | NR-06 | F-033 | 07 | NOT RUN |
| TC-055 | Surface path geometry | NR-06 | F-032 | 07 | NOT RUN |
| TC-056 | Antipodal endpoint handling | NR-08 | F-032 | 07 | NOT RUN |
| TC-057 | Duplicate endpoint handling | NR-08 | F-032 | 07 | NOT RUN |
| TC-058 | Invalid node reference rejection | NR-08, SR-05 | F-030 | 07 | NOT RUN |
| TC-059 | Moving endpoint synchronization | NR-07 | F-040, F-050 | 07 | NOT RUN |
| TC-060 | Custom topology validation | NR-09 | F-039 | 12 | NOT RUN |

## Integration and browser

| ID | Test | Req | Feature | Phase | Status |
|---|---|---|---|---|---|
| TC-061 | Core engine initialization with injected scene | IR-06 | F-086 | 11 | NOT RUN |
| TC-062 | Standalone renderer creation | FR-02 | F-084 | 11 | NOT RUN |
| TC-063 | No nested Canvas assertion | IR-04 | F-085 | 11 | NOT RUN |
| TC-064 | Multiple independent instances | FR-07 | F-008 | 11 | NOT RUN |
| TC-065 | Vanilla TS example type check | IR-02 | F-083 | 17 | NOT RUN |
| TC-066 | React standalone integration | IR-03 | F-084 | 14 | NOT RUN |
| TC-067 | Next.js client build | IR-05 | F-087 | 17 | NOT RUN |
| TC-068 | Actual frame-change detection | TR-03 | F-001 | 18 | NOT RUN |
| TC-069 | Console error monitoring | TR-03 | F-001 | 18 | NOT RUN |
| TC-070 | Alpha channel / transparency | VR-08 | F-006 | 18 | NOT RUN |

## Responsive and visual

| ID | Test | Req | Feature | Phase | Status |
|---|---|---|---|---|---|
| TC-071 | Responsive matrix 320–3840px | TR-04 | F-091 | 13 | NOT RUN |
| TC-072 | Portrait and landscape | TR-04 | F-091 | 13 | NOT RUN |
| TC-073 | Embedded small container | IR-09 | F-091 | 13 | NOT RUN |
| TC-074 | Live resize preserves animation state | IR-09 | F-091 | 13 | NOT RUN |
| TC-075 | High DPR rendering | PR-12 | F-091 | 13 | NOT RUN |
| TC-076 | Deterministic visual regression capture | TR-05 | F-093 | 14 | NOT RUN |
| TC-077 | Rotation visual review | VR-09 | F-001 | 18 | NOT RUN |
| TC-078 | Interaction visual review | VR-09 | F-063 | 18 | NOT RUN |
| TC-079 | Reduced-motion behavior | AR-14 | F-092 | 13 | NOT RUN |
| TC-080 | Owner visual acceptance gate | TR-06 | F-058 | 19 | NOT RUN |

## Lifecycle, security and packaging

| ID | Test | Req | Feature | Phase | Status |
|---|---|---|---|---|---|
| TC-081 | Resource disposal | FR-06 | F-089 | 11 | NOT RUN |
| TC-082 | WebGL context loss/restoration | IR-10, SR-07 | F-090 | 13 | NOT RUN |
| TC-083 | WebGL init failure reporting | SR-07 | F-090 | 13 | NOT RUN |
| TC-084 | No telemetry / offline operation | SR-01, SR-02 | F-082 | 16 | NOT RUN |
| TC-085 | No runtime code evaluation | SR-03 | F-082 | 16 | NOT RUN |
| TC-086 | Dependency audit | SR-08 | F-099 | 16 | NOT RUN |
| TC-087 | Secret scan | SR-09 | F-099 | 16 | NOT RUN |
| TC-088 | Draw-call measurement | PR-01 | F-042 | 15 | NOT RUN |
| TC-089 | Heap after disposal | PR-10 | F-089 | 15 | NOT RUN |
| TC-090 | npm pack inspection | DR-07 | F-099 | 17 | NOT RUN |
| TC-091 | Independent vanilla install | DR-09 | F-100 | 17 | NOT RUN |
| TC-092 | Independent React install | DR-09 | F-100 | 17 | NOT RUN |
| TC-093 | Three.js single-instance verification | IR-07 | F-099 | 17 | NOT RUN |
| TC-094 | Declaration type check | DR-01 | F-083 | 17 | NOT RUN |
| TC-095 | Cold/warm initialization timing | PR-05 | F-001 | 15 | NOT RUN |
| TC-096 | Frame-time percentiles | PR-06 | F-001 | 15 | NOT RUN |
| TC-097 | Quality preset enforcement | PR-07 | F-077 | 12 | NOT RUN |
| TC-098 | No mobile-width downgrade | PR-08 | F-077 | 13 | NOT RUN |
| TC-099 | Multiple-instance benchmark | PR-11 | F-008 | 15 | NOT RUN |
| TC-100 | Publication approval gate | DR-10 | F-099 | 20 | NOT RUN |
| TC-101 | Missing source dataset acquired from pinned URL | SR-02, GR-01 | F-014 | 02 | PASS |
| TC-102 | Existing verified source reused | GR-11 | F-014 | 02 | PASS |
| TC-103 | Invalid checksum rejected | GR-02, GR-10 | F-014 | 02 | PASS |
| TC-104 | Corrupted/incomplete source replaced | GR-10 | F-014 | 02 | PASS |
| TC-105 | Cross-platform path resolution | GR-11 | F-014 | 02 | PASS |
| TC-106 | Missing tracked source lock handled | GR-02 | F-014 | 02 | PASS |
| TC-107 | Source feature-count validation | GR-01 | F-014 | 02 | PASS |
| TC-108 | Animation clock advance, clamp, pause/resume, injection | AR-01, AR-12 | F-062, F-071 | 03 | PASS |
| TC-109 | Render configuration validation | FR-05, SR-05 | F-073 | 03 | PASS |
| TC-110 | Curved path endpoints, elevation, duplicate/antipodal cases | NR-06, NR-08 | F-032 | 03 | PASS |
| TC-111 | Deterministic bounded node motion | AR-05, NR-07 | F-022 | 03 | PASS |
| TC-112 | Deterministic node generation and categories | NR-01, NR-02, GR-07 | F-021, F-022, F-029 | 03 | PASS |
| TC-113 | Bounded deduplicated topology with polygons | NR-04, NR-05 | F-034, F-035, F-041 | 03 | PASS |
| TC-114 | Library-owned resource disposal once | FR-06 | F-089 | 03 | PASS |
| TC-115 | WebGL 2 context, shader compile, draw calls, console errors | TR-03, VR-02 | F-001, F-009 | 03 | PASS |
| TC-116 | Rendered pixels change between fixed animation times | AR-07, TR-03 | F-043 | 03 | PASS |
| TC-117 | Browser pause/resume clock continuity | AR-12 | F-071 | 03 | PASS |
| TC-118 | Representative viewport sanity 320–1920 | IR-09 | F-091 (partial) | 03 | PASS |
| TC-119 | Individual rendering layer evidence capture | TR-05 | F-009, F-021, F-032, F-043 | 03 | PASS |
| TC-120 | Independent viewport tests with overflow and WebGL assertions | TR-04 | F-091 | 04 | PASS |
| TC-121 | Atmosphere renders and can be disabled | TR-03, VR-07 | F-051, F-052 | 04 | PASS |
| TC-122 | Continuous directional rotation and speed changes | AR-01, AR-02, AR-03 | F-062, F-067, F-068 | 04 | PASS |
| TC-123 | Mouse drag interaction and auto-rotation pause | AR-10, AR-13 | F-063 | 04 | PASS |
| TC-124 | Touch drag and pointer cancellation | AR-10 | F-064 | 04 | PASS |
| TC-125 | Explicit pause precedence and orientation reset | AR-12, AR-13 | F-070 | 04 | PASS |
| TC-126 | Reduced-motion preference respected while drag works | AR-14 | F-092 | 04 | PASS |
| TC-127 | Repeated disposal and listener cleanup | FR-06 | F-089 | 04 | PASS |
| TC-128 | Public config defaults and merging | FR-04, FR-08 | F-073, F-079 | 05 | PASS |
| TC-129 | Invalid public configuration rejection | FR-09 | F-078 | 05 | PASS |
| TC-130 | Preset override and config immutability | FR-05 | F-075 | 05 | PASS |
| TC-131 | Custom node/connection validation | NR-03, NR-09 | F-076 | 05 | PASS |
| TC-132 | Independent instances and disposal | FR-07, FR-06 | F-008, F-089 | 05 | PASS |
| TC-133 | Quality density without asset mutation | PR-07 | F-077 | 05 | PASS |
| TC-134 | Vanilla standalone mounting and controls | IR-01 | F-082 | 05 | PASS |
| TC-135 | React Strict Mode single Canvas | IR-03 | F-084 | 05 | PASS |
| TC-136 | R3F scene-only Canvas reuse | IR-04 | F-085 | 05 | PASS |
| TC-137 | Multiple instances selective disposal | FR-07 | F-008 | 05 | PASS |
| TC-138 | WebGL context loss/restoration | IR-10 | F-090 | 07 | PASS |
| TC-139 | Transparent background support | VR-08 | F-006 | 05 | PASS |
| TC-140 | Responsive container resize | IR-09 | F-091 | 05 | PASS |
| TC-141 | Full 19-width responsive matrix | TR-04 | F-091 | 05 | PASS |
| TC-142 | Background config defaults and partial merge | VR-11, VR-12 | F-101 | 06 | PASS |
| TC-143 | Invalid background config rejection | VR-13, VR-14 | F-102 | 06 | PASS |
| TC-144 | Star field enable/disable and modes | VR-15, VR-16 | F-103 | 06 | PASS |
| TC-145 | Density scaling and owned resources | PR-13, FR-06 | F-104 | 06 | PASS |
| TC-146 | Multiple depth layers and parallax | VR-12 | F-105 | 06 | PASS |
| TC-147 | Independent shader uniform animation | AR-19 | F-106 | 06 | PASS |
| TC-148 | Reduced-motion background freeze | VR-15 | F-107 | 06 | PASS |
| TC-149 | Independent background instances and disposal | FR-07, FR-06 | F-108 | 06 | PASS |
| TC-150 | Rendered animation vs Earth rotation (evidence) | AR-19, IR-13 | F-106 | 06 | PASS |
| TC-151 | Custom colors, density and galaxy output | VR-14, VR-13 | F-109 | 06 | PASS |
| TC-152 | Transparent rendering with stars | VR-08 | F-103 | 06 | PASS |
| TC-153 | Consumer-owned background compatibility | VR-16 | F-103 | 06 | PASS |
| TC-154 | Premium demo controls and accessibility | DR-11, AR-20 | F-110 | 06 | PASS |
| TC-155 | Premium demo examples and reduced motion | DR-11, VR-15 | F-110 | 06 | PASS |
| TC-156 | Tarball contents and asset inclusion | DR-04, DR-06 | F-099 | 07 | PASS |
| TC-157 | Strict NodeNext declarations from installed tarball | DR-03 | F-099 | 07 | PASS |
| TC-158 | Core-only consumer creation, asset load and disposal | IR-01 | F-001, F-089 | 07 | PASS |
| TC-159 | Vanilla consumer production build and browser render | IR-01 | F-082 | 07 | PASS |
| TC-160 | React consumer StrictMode single canvas and remount | IR-03 | F-084 | 07 | PASS |
| TC-161 | R3F consumer Canvas reuse and independent disposal | IR-04 | F-085 | 07 | PASS |
| TC-162 | Next.js 15 production build and runtime rendering | IR-05 | F-087 | 07 | PASS |
| TC-163 | WebGL context restoration in headless Chromium | IR-10 | F-090 | 07 | PASS |
| TC-164 | Cross-browser WebGL 2 rendering | TR-05 | F-001 | 07 | PASS |
| TC-165 | Hardware-accelerated in-app rendering evidence | PR-12 | F-112 | 07 | PASS |
| TC-166 | 60-cycle creation/disposal resource stability | FR-06 | F-089 | 07 | PASS |
| TC-167 | Performance measurements across presets | PR-10, PR-11 | F-111 | 07 | PASS |
| TC-168 | Phase 07 visual evidence inventory | VR-20 | F-113 | 07 | PASS |
