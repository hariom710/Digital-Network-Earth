# ISSUE_REGISTER.md

Known issues, limitations and historical disclosures. Resolved historical items remain recorded for governance transparency.

| ID | Issue | Severity | Impact | Affected phase | Resolution criteria | Status |
|---|---|---|---|---|---|---|
| I-001 | Original reference image missing (`docs/references/earth-reference.webp`) | Medium | D-15 supersedes the implementation gate; visual work uses approved specifications. Owner visual acceptance against the original image still requires the image | 19, 21 | Owner supplies original image for final visual acceptance; no redistribution | DEFERRED BY D-15 — original BLOCKED evidence preserved in `docs/Reports/PHASE_03_REPORT.md` |
| I-002 | Natural Earth primary-source license not verified | High | Cannot legally confirm redistribution before bundling | 03, 17 | Primary-source evidence recorded in ASSET_AND_LICENSE_REGISTER | RESOLVED — verified 2026-12-19 from naturalearthdata.com terms of use; public domain, no permission or credit required |
| I-003 | npm package-name availability unverified | Medium | proposed name may be unavailable (D-06) | 17 | Registry check; scoped-name decision if needed | PARTIALLY RESOLVED — `npm view digital-network-earth` returned E404 (not published); availability not guaranteed; no name reserved |
| I-011 | GitHub Actions run 50467273642 failed at `npm test` | High | Clean checkout lacked gitignored source dataset; integration test ENOENT at line 34 | 02 | Corrected `geo:prepare` to use tracked `source-lock.json` and pinned URL; CI runs it before tests; corrected run succeeded | RESOLVED — run `50468306854` (commit `ed0bfd5…`) check suite `136385559545` status `completed`, conclusion `success`; all 13 steps success; zero annotations |

### Root cause and resolution record (Phase 02 CI correction)

The raw Natural Earth GeoJSON and `PROVENANCE.json` are intentionally gitignored. The original `geo:prepare` always downloaded from an unpinned `master` URL, wrote expected provenance only to an ignored file, had no checksum enforcement or existing-file reuse, and CI never invoked it. Therefore a clean GitHub Actions checkout had no source file while the integration test read it directly. Resolution: tracked `assets/geography/source-lock.json` with pinned commit URL and verified checksum/size/feature count; cross-platform `scripts/geography/source-provider.ts` implementing reuse, retry, atomic write and verification; CI prepares the source before tests. Two failure annotations were the test error and the resulting npm exit code 1; the single warning was Node.js 20 deprecation for `actions/checkout@v4` and `actions/setup-node@v4`, resolved by upgrading to v7.
| I-004 | Hardware-accelerated WebGL rendering not yet verified in browser context | Medium | Phase 04 Chrome D3D11 probe reported `ANGLE (AMD, AMD Radeon(TM) Graphics, Direct3D11 vs_5_0)` — hardware WebGL exists; in-app benchmarks still ran on SwiftShader | 04+ | In-app GPU timing on real hardware | PARTIALLY RESOLVED — hardware renderer verified, GPU timing not measured |
| I-013 | Phase 03 CI viewport screenshot timeout | High | One test ran six viewport screenshot cycles in a 30 s budget on software WebGL; run 50501835215 failed | 04 | Split into six independent viewport tests, one Playwright worker, targeted 60 s timeouts only for heavy tests | RESOLVED — CI run 50503266956 success, zero annotations |
| I-014 | WebGL context restore event unavailable in headless browser | Medium | `WEBGL_lose_context.restoreContext()` did not emit `webglcontextrestored` within 5 s; loss state and listener cleanup were verified | 05 | Verify restoration on a supported browser or hardware context | BLOCKED in Playwright — test skipped, not claimed passed |
| I-015 | Next.js fixture build not executed | Medium | Fixture source exists but Next.js is not installed locally; no build verification | 05, 07 | Install fixture dependencies and run `next build` in Phase 07 | ACTIVE — source-level compatibility only |
| I-012 | Saturated node glow in first Phase 03 render | Medium | Large white node blobs obscured continents in initial screenshot | 03 | Reduce point-size scaling and additive intensity at shader/source level; re-capture screenshots | RESOLVED — corrected and re-verified in `Phase_03_Evidence/01-full-globe.png` |
| I-005 | Performance measurements not yet taken | Medium | No numeric budgets can be claimed | 15 | Benchmarks recorded per PERFORMANCE spec | ACTIVE |
| I-006 | Exact portfolio WebGL context inventory incomplete | Low | Multiple-context limit risk at integration | 21 | Count Ball/Computers/Stars/Earth Canvases before integration | ACTIVE |
| I-007 | Historical introductory report created despite explicit no-modification instruction | Low (historical) | Governance transparency | 00 onward | Preserved report + disclosure in README/report and this register | RESOLVED — disclosed |
| I-008 | Phase 00B report initially stated no commits existed | Low (historical) | Documentation accuracy | 00B → 01 | Authoritative Git history (2 commits) used; reconciliation recorded in PHASE_01_REPORT | RESOLVED — reconciled |
| I-009 | Web search unavailable (HTTP 402) in Phase 00 | Low (historical) | Limited primary-source research | 00 | Registry metadata via `npm view` used; source verification deferred | RESOLVED — workaround recorded |
| I-010 | `gh` CLI unavailable | Low | Deployment checks use public GitHub API | 01+ | API check performed; no deployment trigger found | WORKAROUND |

## Notes

Active issues block only the phases listed. I-001 was deferred for implementation by approved D-15 but remains relevant to owner visual acceptance (Phase 19). No issue is marked resolved without recorded evidence.
