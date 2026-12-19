# TESTING_MASTER_SPECIFICATION.md

**Phase 04 verification:** 52 unit tests (8 files), 2 integration tests and 19 Playwright browser tests pass. Added TC-121…TC-127 covering atmosphere on/off rendering, continuous/directional rotation, mouse drag, touch drag/cancellation, pause/reset, reduced motion and disposal. Playwright workers set to 1 after observed screenshot contention; targeted 60 s timeouts applied only to screenshot-heavy tests, not globally. Baseline CI run 50503266956 succeeded with zero annotations before implementation.

**Phase 03 verification:** 42 unit tests (7 files), 2 geographic integration tests and 7 Playwright browser tests pass. Browser tests verify WebGL 2 context, shader compilation (no console/shader errors), five draw calls, 64,128 rendered points, 12,456 triangles, pixel-level frame differences between fixed animation times, pause/resume continuity, six representative viewport widths and capture 17 real screenshots. New test IDs TC-108…TC-119 map to clock, config, path, motion, node, topology, lifecycle and browser checks; all PASS locally.

CI verification order (corrected): checkout → setup-node → `npm ci` → typecheck → lint → format:check → `npm run geo:prepare` → unit tests → integration tests → `npm run geo:verify` → build → Playwright install → browser smoke. Geographic source preparation must precede integration tests because the real Natural Earth test reads the local source; the test now emits an actionable error instead of a bare ENOENT. New regression IDs TC-101…TC-107 cover missing-source acquisition, verified reuse, checksum rejection, corrupted-file replacement, cross-platform paths and missing-lock handling using injected fetchers (no live network in unit tests). Real-data integration tests are never skipped or weakened.

Testing strategy. All tests are **NOT RUN** until their implementation phase; stable IDs and mappings live in `docs/TEST_CASE_REGISTER.md`.

## Unit testing (Vitest)

- Coordinate conversion, longitude normalization, latitude validation.
- Point-in-polygon land containment and antimeridian splitting.
- Deterministic sampling reproducibility and density correction.
- Configuration validation, merge, defaults, unknown-property handling.
- Topology degree bounds, duplicate/antipodal/invalid endpoint handling.
- Connection path calculations for surface and elevated curves.
- Animation time calculations, pause/resume phase continuity.
- Resource ownership logic and disposal tracking.

## Integration testing

- Core engine initialization with injected scene.
- Standalone renderer creation and container sizing.
- React standalone adapter and scene-only adapter.
- Existing R3F Canvas integration — **no nested Canvas** assertion.
- Runtime config updates without scene rebuild (object identity assertion).
- Multiple independent instances.
- Disposal and reinitialization.
- WebGL context loss/restoration.

## Browser testing (Playwright)

- Verify actual drawing via pixel sampling or frame-change detection; a visible canvas alone is insufficient.
- Rotation over time; mouse drag; touch drag.
- Pause/resume; camera reset; config changes.
- Responsive resizing without animation-state reset.
- Console error monitoring.
- Resource lifecycle and context recovery.
- Deterministic seeded config for reproducibility.

## Responsive test matrix

Widths in pixels: 320, 360, 375, 390, 414, 430, 480, 600, 768, 820, 912, 1024, 1280, 1366, 1440, 1536, 1920, 2560, 3840.

Also: portrait and landscape; small embedded containers; dynamic resize; high DPR (2–3); touch and mouse input; multiple instances; existing Canvas integration.

## Visual testing

- Deterministic config, fixed camera and fixed animation time.
- Screenshot capture at each matrix width for regression comparison.
- Automated regression compares rendered output, not subjective quality.
- Owner visual approval (Phase 19) is a separate subjective gate against the supplied reference.
- No fabricated screenshots; no reference substitution.

## Evidence rules

Every result is marked PASS, FAIL, BLOCKED, NOT RUN or NOT APPLICABLE with command, environment and date. Never fabricate results. Blocked tests (e.g., reference-dependent visual tests) must remain BLOCKED until D-02 is satisfied.

## Mapping consistency

Requirement IDs in `docs/MASTER_PROJECT_REQUIREMENTS.md`, feature IDs in `docs/MASTER_FEATURE_REGISTER.md` and test IDs in `docs/TEST_CASE_REGISTER.md` form a consistent chain. Animation IDs A-01…A-18 from `docs/ANIMATION_MASTER_SPECIFICATION.md` are covered by mapped test cases in the register.
