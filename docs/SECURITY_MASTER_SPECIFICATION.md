# SECURITY_MASTER_SPECIFICATION.md

**D-16 (APPROVED):** the library is hosting-independent. No Netlify (or other provider) dependency, SDK, API, key or hosting-specific runtime API. Any automatic deployment configured on this repository's CI is a repository-level convenience, not a library feature. The runtime renders inside the consumer's own site with no separate server, database or backend.

Security, privacy and reliability requirements. **Phase 02 audit:** `npm audit` reports 0 vulnerabilities (info 0, low 0, moderate 0, high 0, critical 0; total 0) across 143 installed packages; 14 direct dependencies, 192 resolved package names. `npm ci` succeeded without force/legacy-peer flags. Repository secret-pattern scan found no credentials. ESLint 9 deprecation was resolved by moving to supported ESLint 10.17.0. Full security/privacy phase audit remains Phase 06. No telemetry or runtime network access exists in implemented code.

## Privacy guarantees

- No telemetry, analytics, tracking or beacons.
- No mandatory external services, APIs, keys, accounts or backend.
- Offline operation after installation; no runtime geographic or shader downloads.
- No mandatory CDN dependencies at runtime.

## Safe execution

- No `eval`, `new Function`, dynamic import of untrusted code or runtime shader execution from user input.
- Shaders are library-owned static assets.
- User-supplied `metadata` is opaque data and is never executed or inserted into code.
- All config and custom network data validated against documented contracts and bounds.

## Resource exhaustion prevention

- Bounded particle counts, node counts, connection counts and degree.
- Bounded altitude, size, intensity, speed, trail length and DPR.
- Validation errors on exceeding limits; no silent allocation blowups.
- Multiple-instance limits documented and measured.

## Reliability

- Typed errors with paths for invalid config.
- WebGL initialization failure reported, not silently replaced by a static globe.
- Context loss/restoration handling owned by the library.
- Cleanup on all exit paths; no listener leaks.
- Safe behavior in SSR/Next.js client boundaries (no `window` access at module scope).

## Supply chain and secrets

- Registry metadata verified before pinning versions (Phase 02).
- No force installs or peer-dependency bypasses.
- Dependency audit in Phase 16; record findings and remediation.
- Public repository scans for secrets in every phase commit.
- No secrets, tokens or private URLs in docs, examples or fixtures.

## License compliance

- Project MIT; third-party licenses recorded in `docs/ASSET_AND_LICENSE_REGISTER.md`.
- Natural Earth licensing evidence must be recorded before redistribution.
- Reference image is never redistributed without permission.
- Dependency licenses documented.

## Browser compatibility and CSP

- WebGL 2 with documented fallback behavior; no silent static substitute.
- Host CSP compatibility: no inline-script requirements for the library runtime.
- README-only external image/badge services (capsule-render, shields.io, skillicons, demoLab) are **presentation only** and are not library runtime dependencies. They do not violate offline operation of the distributed library.
- Document CSP notes in `docs/INTEGRATION_GUIDE.md`.

## Public repository safety

- No credentials, private endpoints or owner-private information committed.
- Unauthorized historical file creation is disclosed in `docs/ISSUE_REGISTER.md` and the historical report; never concealed.
- Deployment and publication require explicit owner approval.
