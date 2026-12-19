# PHASE_02_CI_CORRECTION_REPORT.md — Clean-Checkout Reproducibility and Geographic Integration Test Fix

## 1. Executive summary

The GitHub Actions failure was confirmed as a missing gitignored source dataset in a clean checkout, not a geographic logic defect. A tracked source lock with a pinned immutable upstream commit, a cross-platform preparation module, corrected CI ordering and seven regression tests were added. Isolated clean-checkout verification passed all commands, including both real-data integration tests. The runtime asset is unchanged. Status recorded here as **PENDING REMOTE CI VERIFICATION**; final status is reported after the corrected workflow completes.

## 2. Confirmed root cause

`assets/geography/source/` is gitignored (`.gitignore:23`). The integration test read `assets/geography/source/ne_50m_land.geojson` directly. The original `geo:prepare` always downloaded from an unpinned `master` URL, stored the expected checksum only in an ignored `PROVENANCE.json`, had no existing-file reuse or checksum rejection, and CI never invoked it. Therefore a clean checkout had no source file while the test required one.

## 3. Original CI failure evidence

Run `50467273642`, commit `bfa8d5e583830f09733cf4cf860118b21482ecf1`, job `verify` conclusion `failure`. Steps: checkout/setup-node/npm ci/typecheck/lint/format success; `npm test` failure; remaining steps skipped. Test annotation at `tests/integration/geographic-asset.test.ts:34`: `ENOENT ... /home/runner/work/.../assets/geography/source/ne_50m_land.geojson`.

## 4. Annotations

Two failure annotations: (1) the Vitest ENOENT at line 34 (underlying cause), (2) `Process completed with exit code 1` (the resulting npm process failure — not independent). One warning: "Node.js 20 is deprecated... actions/checkout@v4, actions/setup-node@v4", resolved by upgrading to `actions/checkout@v7.0.1` and `actions/setup-node@v7.2.0` (verified as current releases via GitHub API). Local Playwright `NO_COLOR/FORCE_COLOR` messages are environment-only and unrelated to the GitHub warning.

## 5. Selected correction and rationale

Kept the existing real-data integration test and runtime asset. Added tracked `assets/geography/source-lock.json` (pinned commit URL, size, SHA-256, feature count, CRS, license evidence) and `scripts/geography/source-provider.ts` implementing root resolution from module URL, verified reuse, bounded retries, checksum/size/JSON/feature validation, atomic `.part`+rename writes, and actionable errors. CI prepares the source before tests. Rationale: preserves all verification requirements without committing a 1.6 MB raw dataset or weakening assertions.

## 6–10. Files, source acquisition and identity

Modified: `scripts/geography/prepare.mjs` (thin wrapper), `scripts/geography/generate.mjs` and `verify.mjs` (script-relative roots; lock fallback), `tests/integration/geographic-asset.test.ts` (actionable missing-source error), `.github/workflows/ci.yml`, `tsconfig.json`, README and 6 active docs. Created: `assets/geography/source-lock.json`, `scripts/geography/source-provider.ts`, `tests/unit/source-provider.test.ts`, this report. Pinned URL uses upstream commit `693f11422f4e08d2da4566b854dda53eb7c39fb3`; downloaded bytes verified locally as 1,636,166 bytes and SHA-256 `e874b27a51d146452be360cafb3cc50c86001074a67d534113e6534682f9826b`, 1,420 features, EPSG:4326, public domain. Mismatches fail without updating the lock.

Runtime asset SHA-256 before and after: `ef5bfa4fe0c1b30a2cedc22dca54dcd2a1ab12c78891a2e37d4fbb898c1318ae` — unchanged; no regeneration performed.

## 11–16. Clean-checkout verification

Isolated directory `C:\Users\Hp\AppData\Local\Temp\opencode\dne-clean-checkout` built from tracked files plus corrected new files, with no `node_modules`, build output, test caches, private reference image or ignored geographic source. Source initially absent (verified). Sequence and results: `npm ci` (142 packages, 0 vulnerabilities), `typecheck` 0, `lint` 0, `format:check` 0, `geo:prepare` acquired pinned source from a clean state and verified SHA-256, second `geo:prepare` reused it, `npm test` 32 unit + 2 integration passed, `geo:verify` PASS, `build` PASS, `test:e2e` 1 Chromium smoke passed. All 25 original unit tests remain; 7 new unit tests added (32 total).

## 17. Regression tests

TC-101 missing source acquisition; TC-102 verified reuse with no network; TC-103 checksum rejection; TC-104 corrupted/incomplete replacement; TC-105 cross-platform path resolution; TC-106 missing lock error; TC-107 feature-count validation. All use injected fetchers and temporary fixtures, so no live network calls occur in unit tests.

## 18–21. Documentation, issues and integrity

README, GEOGRAPHIC_DATA_SPECIFICATION, TESTING_MASTER_SPECIFICATION, CONTRIBUTOR_GUIDE, ISSUE_REGISTER, TEST_CASE_REGISTER and IMPLEMENTATION_PROGRESS updated. I-011 remains ACTIVE pending corrected remote CI success, with root cause and resolution recorded. Original PHASE_02_REPORT.md preserved unchanged as historical evidence. Historical report SHA-256 `5CD528CB4802695884B55EA3265DFE65497FAC5BF9DB175E26915BEFDC903E59` verified.

## 22–24. Safety

Portfolio unchanged at `5024e828d736de4860b78053aaad60b1420c5c78`. CI remains verification-only: no deploy, publish, release or tag. No secrets found in new files.

## 25–35. Git and remote verification

Corrective commit message: `fix(ci): prepare verified geographic source before integration tests`; hash `ed0bfd57055e0c14ca52fbb2392f8b7301e0a46d`; pushed successfully (`bfa8d5e..ed0bfd5  main -> main`). Remote CI run `50468306854` (`https://github.com/hariom710/Digital-Network-Earth/actions/runs/50468306854`), job `155723331006`, check suite `136385559545`: status `completed`, conclusion `success`. All 13 steps succeeded, including pinned source preparation, `npm test`, `npm run geo:verify`, build and Playwright smoke. Annotations for the corrected check run: `[]` (the Node 20 warning and both failure annotations are gone). Commit hashes, synchronization and final tree are reported in the corrective completion response, not embedded in this committed file.
