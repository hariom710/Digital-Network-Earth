# MASTER_IMPLEMENTATION_ROADMAP.md

## Revised authoritative roadmap (D-14 — APPROVED)

The original 21-phase roadmap is consolidated into eight comprehensive phases. This consolidation does **not** reduce scope, visual quality, animations, features, requirements, testing, documentation or acceptance criteria. All 112 requirement IDs, 100 feature IDs, 100 test IDs and 18 animation IDs are preserved. Preliminary phases 00, 00B and 00C remain historical completed phases.

| Revised phase | Scope | Legacy coverage | Approval gate |
|---|---|---|---|
| 01 | Master documentation, governance and architecture | 01 | Completed |
| 02 | Development infrastructure and geographic data processing | 02–03 | Current |
| 03 | Globe foundation, continent particles, network nodes, connections and data transmission | 04–08 | After 02 verification |
| 04 | Atmosphere, ocean refinement, visual depth, automatic rotation and user interaction | 09–10 | After 03 |
| 05 | Core engine, public API, React adapters, customization, responsive rendering and WebGL recovery | 11–13 | After 04 |
| 06 | Interactive demo, performance optimization, accessibility, security and privacy | 14–16 | After 05 |
| 07 | Packaging, independent consumer verification, comprehensive testing and owner visual acceptance | 17–19 | After 06 |
| 08 | Publication, deployment and portfolio integration | 20–21 | **Three separate explicit approvals** |

### Legacy-to-revised phase mapping

| Legacy phase(s) | Revised phase |
|---|---|
| 00, 00B, 00C | Historical — unchanged |
| 01 | 01 |
| 02, 03 | 02 |
| 04, 05, 06, 07, 08 | 03 |
| 09, 10 | 04 |
| 11, 12, 13 | 05 |
| 14, 15, 16 | 06 |
| 17, 18, 19 | 07 |
| 20, 21 | 08 |

Phase 08 retains **separate** explicit owner approval gates for npm publication, demo/production deployment and portfolio integration. D-14 authorizes none of them.

### Phase reference interpretation

Active specifications below retain their original legacy phase numbers for traceability and requirement mapping; resolve them through the mapping table above. Historical reports in `docs/Reports/` retain their original phase references and are never rewritten. No requirement, feature, test or animation ID was renumbered or deleted.

---

## Legacy phase detail (retained for traceability; superseded by D-14 mapping)

Authoritative phase sequence. One phase at a time; never begin the next automatically. Feature IDs: `docs/MASTER_FEATURE_REGISTER.md`. Requirement IDs: `docs/MASTER_PROJECT_REQUIREMENTS.md`. D-02 blocks all visual implementation until the original reference image is supplied; nonvisual Phase 03 work may proceed.

## Phase overview

| Phase | Objective | Prerequisite | Visual blocked by D-02 | Owner approval to start |
|---|---|---|---|---|
| Intro | Project understanding | — | N/A | Already complete |
| 00 | Repository and environment discovery | Intro | N/A | Already complete |
| 00B | Repository reconciliation, report preservation | 00 | N/A | Already complete |
| 00C | README and Git closure | 00B | N/A | Already complete |
| 01 | Governance, master specs, architecture | 00C | No | Current phase |
| 02 | Infrastructure, dependencies, build, test foundation | 01 | No | After 01 verification |
| 03 | Geographic data, licensing, preprocessing, coordinates | 02 | No (nonvisual) | After 02 |
| 04 | Globe foundation, initial particles | 03 | **Yes** | After 03 + reference |
| 05 | Reference-quality continents and gradients | 04 | **Yes** | After 04 |
| 06 | Network nodes and animation | 05 | **Yes** | After 05 |
| 07 | Topology, connections, connection animation | 06 | **Yes** | After 06 |
| 08 | Data particles and trails | 07 | **Yes** | After 07 |
| 09 | Atmosphere, ocean, visual depth | 08 | **Yes** | After 08 |
| 10 | Rotation and interaction | 09 | **Yes** | After 09 |
| 11 | Core engine, React adapters, public API | 10 | **Yes** | After 10 |
| 12 | Custom network data, presets, runtime updates | 11 | **Yes** | After 11 |
| 13 | Responsive rendering, WebGL recovery | 12 | Partial | After 12 |
| 14 | Demo playground | 13 | **Yes** | After 13 |
| 15 | Profiling and optimization | 14 | No | After 14 |
| 16 | Accessibility, privacy, security, dependency review | 15 | No | After 15 |
| 17 | Packaging and independent installs | 16 | No | After 16 |
| 18 | Comprehensive verification | 17 | **Yes** | After 17 |
| 19 | Owner visual acceptance | 18 | **Yes** | Owner sign-off |
| 20 | npm publication and deployment | 19 | No | **Explicit approval required** |
| 21 | Portfolio integration | 20 | No | **Explicit approval required** |

## Completed preliminary phases

- **Intro:** project understanding report produced (preserved at `docs/Reports/PROJECT_UNDERSTANDING_REPORT.md`). Disclosure: created despite original no-modification instruction.
- **00:** verified environment, repository absence, missing reference, portfolio baseline.
- **00B:** cloned empty remote into canonical path, relocated report with SHA-256 verification, created README, first commit `b57b1d0…`.
- **00C:** refined README to full required structure, second commit `ba08c7d…`, all 13 decisions acknowledged.

## Phase 01 — Governance, master specifications and architecture (active)

- **Objective:** establish authoritative requirements, governance, architecture and registers; update README and LICENSE.
- **Prerequisites:** 00C verified.
- **In scope:** all documents in §6 of the phase prompt; MIT LICENSE; README maintenance; verification and commit.
- **Out of scope:** dependencies, source code, shaders, datasets, portfolio changes.
- **Files:** `AGENTS.md`, `LICENSE`, `docs/*.md`, `docs/Reports/PHASE_01_REPORT.md`.
- **Features:** none implemented (documentation only).
- **Requirements:** all requirement IDs defined.
- **Tests:** documentation consistency and link checks only.
- **Acceptance:** 22 required files exist, stable IDs consistent, no fabricated evidence, history intact, commit pushed.
- **Documentation updates:** README status, license badge, spec links.
- **Git:** one meaningful commit `docs(phase-01): establish master specifications and project governance`.
- **Stop conditions:** verification failure, missing file, broken cross-reference, deployment trigger.
- **Owner approval:** none beyond D-12/D-13 policy.

## Phase 02 — Infrastructure and dependencies

- **Objective:** validated dependency versions, TypeScript/Vite/ESLint/Prettier/Vitest/Playwright setup.
- **In scope:** `package.json`, tsconfig, vite config, lint/format configs, test scripts, CI skeleton.
- **Out of scope:** rendering code, geographic data, portfolio.
- **Features:** F-093…F-100 (partial tooling only). **Requirements:** DR-01…DR-04, TR-01…TR-04.
- **Tests:** toolchain smoke tests; `npm ci` reproducibility; registry metadata validation.
- **Acceptance:** no force installs; no peer bypass; builds and tests run locally.
- **Git:** `chore(phase-02): configure development infrastructure`.

## Phase 03 — Geographic data and coordinates

- **Objective:** verify Natural Earth primary-source license, acquire chosen resolution, preprocess offline, implement coordinate utilities.
- **In scope:** data manifest, checksums, preprocessing scripts, coordinate conversion, antimeridian, sampling, regression fixtures.
- **Out of scope:** rendering, shaders, visual output.
- **Features:** F-004, F-013…F-014, F-018…F-020. **Requirements:** GR-01…GR-12, SR-02, SR-10.
- **Tests:** coordinate unit and geographic regression tests.
- **Acceptance:** reproducible rebuild hash; license evidence recorded; no invented shapes.
- **Stop conditions:** license evidence unavailable → do not bundle data.
- **Git:** `feat(phase-03): add geographic preprocessing and coordinate utilities`.

## Phase 04 — Globe foundation and initial particles

- **Objective:** ocean sphere, transparent background, first deterministic continent points.
- **Prerequisites:** reference image supplied (D-02), Phase 03 complete.
- **Features:** F-001…F-003, F-005…F-009. **Requirements:** FR-01, VR-01…VR-02, GR-09.
- **Tests:** render smoke, alpha test, geographic regression.
- **Visual verification:** screenshots compared against reference; owner feedback.
- **Git:** `feat(phase-04): implement globe foundation and initial continent particles`.

## Phase 05 — Reference-quality continents

- **Objective:** coastline fidelity, gradients, density/size controls, islands and polar coverage.
- **Features:** F-010…F-012, F-015…F-017. **Requirements:** VR-02…VR-03, GR-06.
- **Tests:** visual regression, config tests.
- **Acceptance:** owner visual review against reference.
- **Git:** `feat(phase-05): refine continent rendering to reference quality`.

## Phase 06 — Network nodes

- **Objective:** geographic, decorative and custom nodes with glow and pulse.
- **Features:** F-021…F-031. **Requirements:** NR-01…NR-03, AR-04…AR-05, VR-04.
- **Tests:** determinism, pulse timing, validation.
- **Git:** `feat(phase-06): implement animated network nodes`.

## Phase 07 — Network topology and connections

- **Objective:** bounded topology, curved/elevated paths, batched geometry, intensity animation.
- **Features:** F-032…F-042. **Requirements:** NR-04…NR-10, AR-06, VR-05, PR-01.
- **Tests:** graph bounds, path geometry, endpoint sync, draw calls.
- **Git:** `feat(phase-07): implement batched network connections and topology`.

## Phase 08 — Data transmission and trails

- **Objective:** particles following real curves with trails and direction control.
- **Features:** F-043…F-050. **Requirements:** AR-07…AR-08, VR-06, NR-07.
- **Tests:** path following, direction, sync, visual.
- **Git:** `feat(phase-08): implement data transmission particles and light trails`.

## Phase 09 — Atmosphere and visual depth

- **Objective:** Fresnel atmosphere, ocean darkness, depth cues, integrated composition.
- **Features:** F-051…F-054. **Requirements:** VR-07, VR-09, VR-01.
- **Tests:** visual review, draw-call and blending checks.
- **Git:** `feat(phase-09): implement atmosphere and integrated visual depth`.

## Phase 10 — Rotation and interaction

- **Objective:** continuous rotation, mouse/touch, damping, resumption, zoom, reset, pause/resume.
- **Features:** F-062…F-072. **Requirements:** AR-01…AR-03, AR-10…AR-13.
- **Tests:** input simulation, continuity, state tests.
- **Git:** `feat(phase-10): implement rotation and interactive controls`.

## Phase 11 — Core engine, adapters and public API

- **Objective:** framework-independent engine, standalone and scene-only React adapters, typed config.
- **Features:** F-073, F-078…F-079, F-082…F-089. **Requirements:** FR-03…FR-12, IR-01…IR-08.
- **Tests:** API, integration, no-nested-Canvas, disposal.
- **Git:** `feat(phase-11): implement core engine, adapters and public API`.

## Phase 12 — Custom data, presets and runtime updates

- **Objective:** custom nodes/connections, presets, runtime config updates, opacity/glow controls.
- **Features:** F-023, F-039, F-055…F-061, F-074…F-076, F-080…F-081. **Requirements:** FR-05, NR-03, NR-09, VR-03.
- **Tests:** config update identity, preset, validation.
- **Git:** `feat(phase-12): add custom network data, presets and runtime updates`.

## Phase 13 — Responsive rendering and WebGL recovery

- **Objective:** container observation, live resize, context recovery, reduced motion.
- **Features:** F-090…F-092. **Requirements:** IR-09…IR-10, AR-14, PR-12.
- **Tests:** viewport matrix, context simulation, DPR checks.
- **Git:** `feat(phase-13): implement responsive rendering and WebGL recovery`.

## Phase 14 — Demonstration playground

- **Objective:** standalone demo with live controls, export, examples.
- **Features:** F-093…F-098. **Requirements:** TR-03, DR-09.
- **Tests:** demo build, interaction tests.
- **Git:** `feat(phase-14): build interactive demonstration playground`.

## Phase 15 — Profiling and optimization

- **Objective:** measured budgets on real hardware; optimize without quality loss.
- **Features:** optimization across F-001…F-092. **Requirements:** PR-01…PR-12.
- **Tests:** benchmarks, frame percentiles, heap, draw calls.
- **Acceptance:** documented numeric budgets; no universal FPS claim.
- **Git:** `perf(phase-15): profile and optimize rendering paths`.

## Phase 16 — Accessibility, privacy, security and dependency review

- **Objective:** audits, validation hardening, dependency audit.
- **Requirements:** SR-01…SR-10, AR-14, TR-06.
- **Tests:** audits, security suite, offline test.
- **Git:** `test(phase-16): complete accessibility, privacy and security review`.

## Phase 17 — Packaging and distribution

- **Objective:** ESM bundle, declarations, exports map, npm pack, independent installs.
- **Features:** F-099…F-100, F-087. **Requirements:** DR-01…DR-10.
- **Tests:** pack inspection, install into vanilla/React/Next examples.
- **Stop conditions:** no publication without owner approval.
- **Git:** `chore(phase-17): prepare package and verify independent installs`.

## Phase 18 — Comprehensive verification

- **Objective:** full functional, visual, animation, responsive and lifecycle verification.
- **Requirements:** all TR IDs. **Tests:** entire register executed with recorded results.
- **Acceptance:** no FAIL; BLOCKED items listed with owner decision.
- **Git:** `test(phase-18): execute comprehensive verification suite`.

## Phase 19 — Owner visual acceptance

- **Objective:** owner reviews actual rendering against reference and approves release readiness.
- **Acceptance:** explicit owner sign-off recorded; no fabrication.
- **Git:** `docs(phase-19): record owner visual acceptance`.

## Phase 20 — Publication and deployment (approval-gated)

- **Objective:** npm publication and demo deployment **only after explicit owner approval**.
- **Requirements:** DR-10. **Stop:** no approval → phase not executed.
- **Git:** `release(phase-20): publish approved package and demo`.

## Phase 21 — Portfolio integration (approval-gated)

- **Objective:** integrate into portfolio's existing Canvas, preserving all existing effects.
- **Features:** F-085…F-086. **Requirements:** IR-04, IR-12.
- **Stop:** requires Phase 19/20 approval and separate integration authorization; no portfolio modification before then.
- **Git:** `feat(phase-21): integrate Earth into portfolio Canvas`.

## Universal phase completion criteria

Each phase ends with: in-scope work complete; tests/verification recorded; documentation and README updated; historical report intact; secrets scan clean; no unrelated files; meaningful commit pushed and synchronized; final report in the mandated format. Any failure is reported, not concealed.
