# CONTRIBUTOR_GUIDE.md

Contribution workflow. Development commands remain **PLANNED** until Phase 02 verifies them.

## Repository setup (planned commands)

```bash
git clone https://github.com/hariom710/Digital-Network-Earth.git
cd Digital-Network-Earth
# npm ci  -- available only after Phase 02 creates and verifies the lockfile
```

Required environment: Node.js 22 baseline, npm, Git. TypeScript 5.9.3 and Three.js 0.180.0 baselines to be pinned in Phase 02.

## Development workflow

1. Read `AGENTS.md`, `docs/MASTER_PROJECT_REQUIREMENTS.md`, the active specification and `docs/IMPLEMENTATION_PROGRESS.md`.
2. Work only on the current authorized phase (see roadmap); do not start later phases.
3. Respect D-02: no visual implementation without the reference image.
4. Update affected documentation in the same change.
5. Add or update test cases with stable IDs in `docs/TEST_CASE_REGISTER.md`.
6. Verify, then commit and push per D-12 with a meaningful phase/conventional message.

## Coding standards

- TypeScript strict mode; no `any` in public contracts.
- Stable IDs for requirements, features, tests and animations.
- No per-frame React state updates; no geometry/material creation inside frame loops.
- No per-particle timers; one authoritative clock per instance.
- Explicit ownership of renderer, camera, controls and resources.

## Shader conventions

- Library-owned static GLSL only; no runtime or user-supplied shader execution.
- Shared time uniform; document attribute layouts.
- Avoid native-line-width assumptions; use ribbons/quads for thickness.
- Document color-space and blending behavior.

## Testing requirements

- Unit coverage for coordinate, config and topology logic.
- Browser verification of actual rendering/animation, not just canvas presence.
- Responsive matrix and reduced-motion tests.
- Record results as PASS/FAIL/BLOCKED/NOT RUN/NOT APPLICABLE; never fabricate evidence.

## Documentation requirements

- Use cross-references instead of duplicated text.
- Update README status, progress and links every phase (D-13).
- Update `docs/IMPLEMENTATION_PROGRESS.md`, `docs/ISSUE_REGISTER.md` and `docs/OWNER_DECISION_REGISTER.md` when relevant.

## Commit conventions

Use conventional, phase-specific messages such as `feat(phase-06): implement animated network nodes` or `docs(phase-01): establish master specifications and project governance`. Stage only verified changes; never commit secrets, generated artifacts or unrelated files. No force push, history rewrite, tags or releases without approval.

## Pull requests

Describe requirement/feature/test IDs, verification commands and results, documentation changes, and any owner decision required. PRs that skip verification or add unrelated changes will be rejected.

## Dependency changes

Validate versions from registry metadata; record rationale; no force installs or legacy-peer bypasses; preserve Three.js externalization and optional React peers; update `docs/ASSET_AND_LICENSE_REGISTER.md`.

## Licensing

Project code is MIT. Third-party assets are documented separately; never assume MIT for external data. Do not redistribute the owner reference image.

## Security reporting

Report vulnerabilities privately to the owner before public disclosure. Never commit credentials or private endpoints.

## Performance and visual regression reporting

Include measured conditions, hardware, browser, command and before/after evidence. Never remove required animations or downgrade quality solely to improve numbers.

## Owner approval boundaries

No npm publication, GitHub release/tag, deployment or portfolio modification without explicit owner approval. New decisions must be recorded as UNRESOLVED until the owner approves.
