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

## Unresolved decisions

No unresolved decisions registered. New unresolved items must be added here with question, options, advantages/disadvantages, recommendation, blocking phase and owner status **UNRESOLVED** — never silently approved.

## Decision counts

14 APPROVED decisions (D-01…D-14). D-01…D-13 are unchanged by D-14.
