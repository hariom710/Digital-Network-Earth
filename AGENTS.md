# AGENTS.md — Permanent AI Development Governance

This file governs all AI-assisted and human development work on Digital Network Earth. It is authoritative for this repository after the latest explicit owner instructions.

## 1. Project identity

Digital Network Earth — an independent, reusable, open-source, real-time 3D Earth visualization library. Owner: Hariom Balang.

## 2. Project objective

Deliver a production-quality, framework-independent Three.js library producing a premium futuristic digital Earth with accurate continent particles, animated network nodes, connections, data transmission trails, atmosphere, rotation and interaction. It must be genuinely real-time 3D — never a static image, video, flat SVG or texture-only substitute.

## 3. Canonical repository

- Local: `D:\projets\Digital-Network-Earth`
- Remote: `https://github.com/hariom710/Digital-Network-Earth.git`
- Branch: `main`

## 4. Related portfolio relationship

The [Hariom Balang portfolio](https://github.com/hariom710/hariombalang) at `D:\projets\hariombalang` is the first intended consumer, not a dependency. The library must function without portfolio source, assets, styling or architecture. Portfolio files are never modified before explicit integration approval (D-09).

## 5. Approved technology direction

TypeScript 5.9.3 baseline; Three.js 0.180.0 baseline; WebGL 2; GLSL; typed arrays; BufferGeometry; GPU-driven animation. React 19 / React DOM 19 / React Three Fiber 9 / Drei 10 (only where justified) as optional integration layers. Node.js 22, npm, Vite, Vitest, Playwright, ESLint, Prettier, GitHub Actions. Natural Earth data with offline preprocessing. Exact versions validated in Phase 02. Three.js externalized from the published bundle. See `docs/ARCHITECTURE_MASTER_SPECIFICATION.md`.

## 6. Architectural boundaries

Framework-independent core first. React is an adapter, never a core dependency. Separate renderer-owned and scene-only engine paths. No nested Canvas. No duplicate Three.js runtime where avoidable. Dependency direction is one-way: core → adapters; adapters never imported by core. The library is completely hosting-independent (D-16): no hosting SDKs, APIs, servers, databases or keys; it renders directly inside any compatible host website and retains offline runtime. See `docs/ARCHITECTURE_MASTER_SPECIFICATION.md`.

## 7. Permanent owner requirements

Preserve real-time 3D, geographic accuracy, particle land, node/connection/trail animation, atmosphere, smooth rotation, mouse/touch interaction, damping and rotation resumption, configuration, transparency, responsive rendering, offline operation, no telemetry/tracking/API keys/CDN/backend, no nested Canvas, no automatic effect removal for performance, no mobile-width quality downgrade, no unsupported FPS guarantees. Full inventory: `docs/MASTER_PROJECT_REQUIREMENTS.md`.

## 8. Authority hierarchy

1. Latest explicit owner instructions.
2. `AGENTS.md`.
3. `docs/MASTER_PROJECT_REQUIREMENTS.md`.
4. Approved active specifications.
5. `docs/MASTER_IMPLEMENTATION_ROADMAP.md`.
6. Current phase prompt.
7. Historical reports.

Conflicts must be identified explicitly; the higher-authority instruction wins. Never conceal failures or incomplete implementation.

## 9. Approved owner decisions

D-01…D-16 are APPROVED and authoritative. Register: `docs/OWNER_DECISION_REGISTER.md`. D-14 establishes eight comprehensive phases; D-15 permits visual work from approved specifications without the original image; D-16 requires complete hosting independence. Do not reopen decisions without material new evidence.

## 10. Phase-based implementation workflow

Follow the eight-phase D-14 roadmap in `docs/MASTER_IMPLEMENTATION_ROADMAP.md`. Legacy phase numbers in active specifications resolve through the mapping table there; historical reports keep their original numbers. Execute one phase at a time. Each phase requires defined scope, verification, documentation updates, a meaningful commit and push. Do not begin the next phase automatically.

## 11. Scope restrictions

No dependencies installed, globe implemented, shaders written, datasets downloaded, packages published, tags/releases created, or deployments performed in documentation phases. Do not create empty files to inflate counts.

## 12. Visual fidelity requirements

Reference Network preset colors are provisional until the owner supplies `docs/references/earth-reference.webp`. No pixel-perfect claims, screenshots or substitute reference images. See `docs/VISUAL_MASTER_SPECIFICATION.md`.

## 13. Geographic accuracy requirements

Natural Earth source; primary-source license verification before redistribution; deterministic spherical sampling; antimeridian, polar, island and hole handling; no invented ellipses. See `docs/GEOGRAPHIC_DATA_SPECIFICATION.md`.

## 14. Animation preservation rules

One authoritative clock per instance; time-based animation; no per-particle timers; no per-frame React state updates or geometry rebuilds; preserve all required animations; rotation speed/direction changes must not jump orientation; respect `prefers-reduced-motion` without removing default behavior. See `docs/ANIMATION_MASTER_SPECIFICATION.md`.

## 15. Performance optimization rules

Optimize architecture, not features. Draw-call batching, shared materials, typed arrays, GPU animation, measured budgets. No universal 60 FPS guarantee. See `docs/PERFORMANCE_MASTER_SPECIFICATION.md`.

## 16. Rendering ownership rules

Core never creates a Canvas unless using the standalone adapter. Scene-only adapter uses an existing scene/camera. Three.js is externalized from distribution. Ownership of renderer, camera, controls and scene must be explicit.

## 17. Resource lifecycle rules

Dispose library-owned geometries, materials, textures, shaders, targets, listeners and controls. Never dispose consumer-owned resources. Support multiple independent instances and WebGL context loss/restoration. See `docs/ARCHITECTURE_MASTER_SPECIFICATION.md`.

## 18. Responsive design rules

Container-based rendering and live resize without resetting animation state. All documented viewport widths in `docs/TESTING_MASTER_SPECIFICATION.md`. No mobile-width-only quality downgrade.

## 19. Accessibility requirements

Respect `prefers-reduced-motion`; keyboard-safe controls where applicable; no motion-only information; documented container sizing. See `docs/MASTER_PROJECT_REQUIREMENTS.md` (AR-14, VR-10).

## 20. Security and privacy requirements

No telemetry, tracking, mandatory services, runtime code evaluation, untrusted shaders or secrets. Validate all config and custom network data; bound counts. See `docs/SECURITY_MASTER_SPECIFICATION.md`.

## 21. Dependency management rules

Validate exact versions in Phase 02 from registry metadata; no force installs or legacy-peer bypasses; no unnecessary dependencies; peer dependencies for Three.js/React; document licenses.

## 22. Licensing rules

Project MIT (`LICENSE`). Third-party assets licensed separately in `docs/ASSET_AND_LICENSE_REGISTER.md`. Reference image is not redistributed without permission.

## 23. Testing requirements

Unit, integration, browser, visual, responsive and lifecycle tests with stable IDs in `docs/TEST_CASE_REGISTER.md`. Results marked PASS/FAIL/BLOCKED/NOT RUN/NOT APPLICABLE only. Never fabricate results.

## 24. Documentation maintenance

All specifications are living documents. Update affected documents in the same phase as changes. Use cross-references instead of duplication.

## 25. README maintenance

Preserve the portfolio-inspired design. Update status, progress, links, limitations and badges each phase. Never claim implementation that does not exist.

## 26. Git commit and push policy

After each verified phase: update docs and README, run checks, inspect status/diff, scan for secrets and unrelated files, stage only relevant changes, create a meaningful phase commit, push to `origin main`, verify local/remote hashes and ahead/behind, and report commit hash and push result. D-12.

## 27. Production deployment restrictions

No deployment without explicit owner approval. Verify workflow/deployment triggers before pushing.

## 28. npm publication restrictions

No publication, name reservation, tag or release without explicit owner approval. Package name `digital-network-earth` is proposed and unverified. See `docs/PACKAGE_AND_DISTRIBUTION_SPECIFICATION.md`.

## 29. Portfolio integration restrictions

Integration into `D:\projets\hariombalang` only in separately approved Phase 21, using the existing Canvas, preserving all existing effects. D-09. See `docs/INTEGRATION_GUIDE.md`.

## 30. Owner approval boundaries

New decisions require owner approval. Record unresolved decisions in `docs/OWNER_DECISION_REGISTER.md` as UNRESOLVED; never silently approve.

## 31. Issue management

Track known limitations in `docs/ISSUE_REGISTER.md` with severity, impact, affected phase, resolution criteria and status.

## 32. Technical decision management

Architectural alternatives are documented in the relevant specification with rationale. Approved owner decisions override recommendations.

## 33. Failure reporting

Report blockers, rejected pushes, failed tests and missing evidence immediately and accurately. Preserve existing Git history. Never fabricate completion.

## 34. Phase completion criteria

All in-scope files and tests complete; verification results recorded; documentation and README updated; historical evidence intact; commit pushed and synchronized; final report delivered with the mandated structure.

## 35. Token efficiency

Reuse verified evidence; avoid repeated environment discovery, broad scans and full re-reads of unchanged documents; use stable IDs and cross-references; keep command output focused; never sacrifice quality or verification for token savings.

## 36. Mandatory final report format

Every phase report must state objective, actual scope, verified evidence, files created/modified, verification commands and results, failures/limitations, decision/policy compliance, Git commit hash, push result, synchronization, final status, and next-phase readiness. Distinguish implemented, documented, approved, recommended and unverified information.

## 37. Mandatory pre-push verification (D-12)

Vitest and Playwright transpile TypeScript with esbuild and do **not** type-check. Passing tests are not proof that `tsc` succeeds. Before every commit and push under D-12, run `npm run verify` (typecheck, lint, format:check, geo:prepare, test, geo:verify, build, e2e) on the exact tree being committed. A green test suite alone is never sufficient evidence for a verified push. CI failure run #8 (commit `dd1d247`) was caused by skipping this step.
