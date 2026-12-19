# OWNER_DECISION_REGISTER.md

Authoritative owner decisions. All listed decisions are **APPROVED**. Approval timestamps are intentionally not invented. New decisions are added only with explicit owner approval.

| ID | Scope | Decision | Rationale | Affected specifications | Status |
|---|---|---|---|---|---|
| D-01 | Repository | Canonical directory `D:\projets\Digital-Network-Earth` | Remove path ambiguity | All | APPROVED |
| D-02 | Visual | Original reference image required before visual implementation | Visual acceptance must be reference-based | VISUAL, ROADMAP, PHASE_01_REPORT | APPROVED |
| D-03 | Licensing | MIT with documented third-party terms | Reusable open-source library | LICENSE, ASSET_AND_LICENSE | APPROVED |
| D-04 | Dependencies | Stable, portfolio-compatible versions | Avoid compatibility breakage | ARCHITECTURE, PACKAGE | APPROVED |
| D-05 | Geography | Natural Earth data | Accurate, appropriately licensed | GEOGRAPHIC_DATA | APPROVED |
| D-06 | Distribution | Proposed name `digital-network-earth`, subject to availability | Matches proposed API | PACKAGE | APPROVED |
| D-07 | Architecture | Independent core + standalone and scene-only React adapters | Framework independence | ARCHITECTURE, PUBLIC_API | APPROVED |
| D-08 | Performance | Visual fidelity first; measured targets | Avoid unsupported FPS claims | PERFORMANCE, VISUAL | APPROVED |
| D-09 | Portfolio | Integration only in separately approved phase | Preserve portfolio | INTEGRATION, ROADMAP | APPROVED |
| D-10 | Governance | Preserve and relocate historical report; record disclosure | Historical integrity | Reports, ISSUE_REGISTER | APPROVED |
| D-11 | Research | Use available verified sources incl. npm registry | Avoid invented metadata | All specifications | APPROVED |
| D-12 | Git | Commit and push verified changes each phase after verification | Progressive GitHub history | AGENTS.md, ROADMAP | APPROVED |
| D-13 | README | Portfolio-inspired design; maintain README each phase | Consistent professional presentation | README, AGENTS.md | APPROVED |
| D-14 | Roadmap | Consolidate the original 21-phase roadmap into eight comprehensive phases without reducing scope, visual quality, animations, features, requirements, testing, documentation or acceptance criteria | Fewer governance boundaries with no loss of work | MASTER_IMPLEMENTATION_ROADMAP, all specifications, IMPLEMENTATION_PROGRESS | APPROVED |
| D-15 | Visual prerequisite | Proceed without the original reference image using existing approved visual specifications; supersede the mandatory image requirement of D-02; preserve all visual quality, features, animations and geographic accuracy | Unblocks Phase 03 visual implementation without reducing scope | VISUAL_MASTER_SPECIFICATION, PHASE_03_REPORT, all rendering specs | APPROVED |
| D-16 | Hosting independence | Digital Network Earth must remain completely hosting-independent: no Netlify dependency, no hosting-specific runtime APIs/SDKs, renders directly in consumer sites on any compatible host, no Earth server/backend/API keys, offline runtime preserved; existing automatic Netlify authorization applies only to this repository's CI and does not require using Netlify; no new hosting providers without approval | Keeps the library reusable and framework/host agnostic | ARCHITECTURE, SECURITY, PACKAGE, INTEGRATION, VISUAL specs | APPROVED |

| D-17 | Visual reference and animated background requirement | Owner supplied a visual description of a premium digital Earth with dense fine continent particles, dark oceans, cyan/blue and violet/magenta split illumination, intricate thin elevated triangular/polygonal network structures, bright star-like nodes, spherical depth and controlled atmosphere. Required: genuine real-time 3D, continuous rotation, animated stars/galaxy background, mouse/touch interaction, smooth auto-resume, preserved effects and hosting-independent integration. Explicit future background system: genuine animated star field, multiple depth layers, configurable density/speed/colors, optional galaxy illumination, transparent mode, consumer-owned background compatibility, enable/disable, disposal and reduced-motion support. Architecture/configuration boundaries in Phase 05; actual background rendering in Phase 06. D-15 still applies: a missing local image file must not block implementation; final visual acceptance remains with the owner | Approved owner description is authoritative visual direction; no substitute image generated; no redistribution claim | VISUAL_MASTER_SPECIFICATION, MASTER_PROJECT_REQUIREMENTS, PUBLIC_API_SPECIFICATION, PHASE_05_REPORT, Phase 06 background work | APPROVED |

## Unresolved decisions

No unresolved decisions registered. New unresolved items must be added here with question, options, advantages/disadvantages, recommendation, blocking phase and owner status **UNRESOLVED** — never silently approved.

## Decision counts

17 APPROVED decisions (D-01…D-17). D-15 supersedes only D-02's mandatory-image gate for visual implementation; D-02's non-redistribution and reference-analysis requirements remain in force should the image later be supplied. D-17 adds the approved visual description and the future animated-space-background requirement. D-01…D-14 are unchanged.
