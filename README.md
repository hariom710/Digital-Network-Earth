#  Digital Network Earth

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&height=220&section=header&text=Digital%20Network%20Earth&fontSize=42&fontAlignY=35&desc=Real-time%203D%20Earth%20%7C%20Three.js%20%7C%20TypeScript&descAlignY=58&color=gradient&fontColor=ffffff" alt="Digital Network Earth header" />
</p>

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1000&color=22D3EE&center=true&vCenter=true&width=900&lines=Framework-independent+Three.js+core;React+and+vanilla+adapters;Geographic+particle+globe;Network+nodes+and+connections" alt="animated typing" />
</p>

<p align="center">
  An independent, reusable, open-source real-time 3D Earth visualization library — built for a premium developer portfolio and designed for any website, dashboard or application.
</p>

<p align="center">
  <a href="https://github.com/hariom710/Digital-Network-Earth">
    <img src="https://img.shields.io/badge/Source%20Code-181717?style=for-the-badge&logo=github&logoColor=white" alt="source code" />
  </a>
  <a href="https://github.com/hariom710">
    <img src="https://img.shields.io/badge/GitHub-hariom710-0A66C2?style=for-the-badge&logo=github" alt="github profile" />
  </a>
  <a href="https://www.linkedin.com/in/hariombalang/">
    <img src="https://img.shields.io/badge/LinkedIn-Hariom%20Balang-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" alt="linkedin" />
  </a>
  <img src="https://img.shields.io/badge/License-MIT-22D3EE?style=for-the-badge" alt="MIT license" />
  <img src="https://img.shields.io/badge/Status-Phase%2007-8B5CF6?style=for-the-badge" alt="development status" />
</p>

---

> **Project status:** Phase 07 engineering complete (pending final CI). The library is packaged as a locally installable tarball with corrected exports, declarations and a bundled geographic asset. Independent core, vanilla, React, R3F and Next.js consumers were installed from the tarball and verified in production builds and browsers. WebGL restoration now passes, hardware acceleration was measured on AMD Radeon D3D11 (~150 FPS headed), and three browsers were verified. Phases 05 and 06 implemented and verified. The real WebGL 2 globe is now a reusable, framework-independent library with a typed config, vanilla mount API, React standalone and React Three Fiber scene-only adapters, six color presets, four quality presets, custom nodes/connections, responsive rendering, WebGL recovery and a shader-driven animated star/galaxy background with three parallax depth layers. A premium interactive demo is at `demo/premium.html`. 69 unit, 2 integration and 51 browser tests pass under strict TypeScript; `npm run verify` is the mandatory pre-push gate. There is **no published npm package** and no final owner visual acceptance yet. See [Development Progress](#development-progress), [Development Preview](#development-preview) and [Documentation](#documentation).

---

##  Overview

**Digital Network Earth** is a framework-independent TypeScript and Three.js library for rendering a premium, futuristic digital Earth in real time. The intended visual direction is a dark ocean sphere, accurately sampled continent particles in cyan / blue / purple / magenta, glowing network nodes, elevated polygonal connections, traveling data particles, a Fresnel atmosphere and smooth interactive rotation over a transparent background.

The library is being built as an **independent reusable package**, not as a component tightly coupled to any one website. Its first intended consumer is the [Hariom Balang portfolio](https://github.com/hariom710/hariombalang) — but only after the library is complete, tested and explicitly approved. The portfolio is **not modified** during library development.

No static image, GIF, prerecorded video, rotating flat image or simple texture globe will be used. The result must be an actual WebGL 2 real-time 3D visualization.

##  Product Vision

The intended result is a premium futuristic digital Earth suitable for a high-end developer portfolio:

-  **Ocean** — a genuine dark spherical foundation (`#070A13` proposed) with correct depth testing and no rear-side leakage.
-  **Continents** — thousands of illuminated particles following real coastlines and major islands, including Antarctica, in a cyan / blue / purple / magenta gradient with a pale highlight (`#22D3EE`, `#3B82F6`, `#8B5CF6`, `#EC4899`, `#F5D0FE` proposed starting values).
-  **Network** — bright glowing nodes on and slightly above the surface, interconnected by triangular and polygonal structures with both surface-following and elevated arc connections.
-  **Motion** — animated data transmission along real connections, traveling light particles with trails, pulsating nodes, atmospheric glow and smooth continuous rotation.
-  **Presentation** — strong three-dimensional depth, transparent surrounding background, and support from small embedded containers to full-screen rendering.

All values above are proposed starting points, not final choices. Under approved D-15, visual implementation proceeds from these specifications without the private reference image; values can be refined if the image is later supplied. The Phase 03 engine renders these concepts now; final visual acceptance remains a separate owner gate.

##  Planned Features

> Phase 03 implements the globe, geographic particles, nodes, topology, curved connections and data-transmission layers at engine level. Items below that are not yet implemented — atmosphere, automatic rotation, public adapters and final demo — remain **planned**.

-  Framework-independent Three.js core with an explicit renderer / camera / resource ownership boundary
-  Accurate continent particles from bundled Natural Earth geographic data
-  Deterministic spherical sampling with reduced polar clustering
-  Glowing, pulsating network nodes — decorative and geographically anchored
-  Batched local, elevated-arc and long-distance network connections
-  Luminous data particles following actual curved connection paths
-  Animated transmission highlights and trails driven by shared shader time
-  Fresnel-based atmospheric glow with no mandatory full-screen post-processing
-  Continuous automatic rotation with damped mouse and touch interaction
-  Standalone and scene-only React adapters — **no nested Canvas instances**
-  Strongly typed, validated, updatable configuration API
-  Offline operation: no telemetry, tracking, remote APIs, mandatory keys or backend

##  Development Preview

![Actual Phase 04 WebGL 2 globe rendering with atmosphere](docs/Reports/Phase_04_Evidence/02-combined-globe.png)

Run `npm run dev` and open the preview URL. Query parameters support engineering inspection: `?time=1` fixes animation time, `?layer=continents|nodes|connections|transmission|atmosphere` isolates a layer, `?view=front|side|top|back` selects a camera viewpoint, `?dpr=1` fixes device pixel ratio, `?rotate=0` disables auto-rotation, `?speed=` and `?dir=-1` adjust rotation, `?atmosphere=0` or `?atmIntensity=` controls the glow, `?paused=1` freezes the animation clock, and `?interaction=0` disables pointer controls.

Current verified preview statistics: 60,000 land particles, 178 nodes (130 geographic + 48 decorative), 395 connections, 3,950 transmission points, **6 draw calls** (7 with the animated star field enabled), 64,128 rendered points and 18,472 triangles. Phase 04 before/after evidence is in [docs/Reports/Phase_04_Evidence](docs/Reports/Phase_04_Evidence); Phase 03 evidence remains in [Phase_03_Evidence](docs/Reports/Phase_03_Evidence). Measurements were taken on a headless SwiftShader renderer — not representative of GPU hardware.

##  Highlights

-  **One system, many consumers** — core engine first, React as an integration layer
-  **Portfolio-compatible baseline** — Three.js 0.180, React 19, React Three Fiber 9, Drei 10
-  **GPU-first rendering** — BufferGeometry, Points, InstancedMesh, batched lines, GLSL shaders
-  **Deterministic generation** — reproducible geography, nodes and topology
-  **Lifecycle-safe** — owned GPU resources, listeners and controls are disposed; consumer-owned resources are never touched
-  **Accessibility-aware** — respects explicit `prefers-reduced-motion` preferences

##  Tech Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=typescript,threejs,react,vite,node,git,github" alt="technology icons" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/React%20Three%20Fiber-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Three Fiber" />
  <img src="https://img.shields.io/badge/WebGL%202-990000?style=for-the-badge" alt="WebGL 2" />
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/Playwright-45BA4B?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright" />
</p>

| Layer | Technology | Role | Status |
|---|---|---|---|
| Core rendering | TypeScript, Three.js 0.180, WebGL 2, GLSL | Framework-independent engine | Planned |
| React integration | React 19, React Three Fiber 9, Drei 10 (optional) | Standalone + scene-only adapters | Planned |
| Geographic data | Natural Earth (evaluate 1:50m default, 1:10m high fidelity) | Offline, bundled, deterministic particles | Planned — licensing to verify |
| Build | Vite, TypeScript 5.9 | Dev server, bundling, declarations | Planned |
| Testing | Vitest, Playwright | Unit, browser and visual verification | Planned |
| Quality | ESLint, Prettier | Linting and formatting | Planned |

##  Architecture

The framework-independent core is organized into coordinated rendering layers, all attached to one shared group so they stay synchronized during rotation and interaction:

| Layer | Planned implementation |
|---|---|
| 1 — Ocean sphere | Dark spherical foundation with correct depth testing and back-face handling |
| 2 — Continent particles | Points + BufferGeometry, deterministic geographic sampling, shader twinkle |
| 3 — Network nodes | Glowing nodes on and slightly above the surface, shader pulse and motion |
| 4 — Network connections | Batched LineSegments or ribbon geometry; local, arc and polygonal structures |
| 5 — Data transmission | GPU-interpolated luminous particles following actual curved paths, with trails |
| 6 — Atmosphere | Fresnel shader shell, additive glow, no mandatory post-processing |

Consumers will be able to use the core in their own Three.js scene, mount a standalone adapter, or render a scene-only adapter inside an existing React Three Fiber Canvas. Three.js will be externalized from the distributed bundle to avoid duplicate copies. Full module responsibilities, ownership boundaries and flows are specified in [ARCHITECTURE_MASTER_SPECIFICATION.md](docs/ARCHITECTURE_MASTER_SPECIFICATION.md).

##  Public API Direction

The final API will be established through implementation and verification. The following is **illustrative only** and is **not implemented**:

```tsx
import { DigitalEarth } from "digital-network-earth/react";

export default function EarthSection() {
  return (
    <DigitalEarth
      config={{
        rotation: { enabled: true },
        rendering: { transparentBackground: true },
      }}
    />
  );
}
```

| Config category | Purpose |
|---|---|
| `globe`, `rotation` | Radius, ocean styling, rotation speed and direction |
| `continents` | Particle density, size, colors, twinkle |
| `nodes` | Count, placement, pulse, movement, custom geographic nodes |
| `connections` | Density, opacity, arc height, topology |
| `transmission` | Speed, direction, frequency, size, trails |
| `atmosphere`, `rendering` | Glow intensity, transparency, quality, device pixel ratio |
| `camera`, `controls` | Framing, zoom limits, damping, input behavior |
| `quality`, `customNetworkData` | Presets and consumer-supplied network data |

##  Integration Direction

| Consumer | Planned entry point | Notes |
|---|---|---|
| Vanilla TypeScript / JavaScript | Core entry point (`digital-network-earth`) | Framework-independent; consumers own renderer and lifecycle when using scene injection |
| React standalone | `digital-network-earth/react` — `<DigitalEarth />` | Owns its renderer; no nested Canvas |
| Existing React Three Fiber scene | Scene-only adapter | Uses the existing Canvas, camera and scene; no second WebGL context |
| Next.js client components | React adapter behind a client boundary | Planned; to be verified during the integration phase |

React is an integration layer, not a mandatory dependency of the core. Entry points and import paths above are **planned**, not published.

##  Future Portfolio Integration

The first intended consumer is the existing [Hariom Balang portfolio](https://github.com/hariom710/hariombalang). Integration must preserve its layout, technology balls, animated stars, typewriter effects, rotating borders, responsive behavior and existing Earth component until the owner explicitly approves replacement. The approved direction is to place the new Earth into the portfolio's **existing Canvas** — avoiding duplicate Three.js copies, extra WebGL contexts, nested Canvas instances and added startup latency. No portfolio files are modified during library development; integration occurs only in the separately approved Phase 21.

##  Performance Philosophy

Visual quality and performance are both essential. Performance will come from rendering architecture, not by removing required animations or lowering default visual quality.

-  GPU-based animation driven by a single shared time uniform — no per-particle JavaScript timers
-  Batched draw calls, shared materials, BufferGeometry, Points and InstancedMesh
-  Compact typed arrays, deterministic generation and cached preprocessed geographic data
-  Efficient shaders; full-screen post-processing only with measured justification
-  Appropriate device-pixel-ratio configuration and explicit disposal of owned resources
-  **No universal 60 FPS claim** — targets will be set from measured prototypes on real hardware and browsers
-  No automatic quality downgrade solely for mobile screen width; explicit `prefers-reduced-motion` preferences are respected

##  Installation

**Not published.** The repository now contains a private pre-release `package.json` (`0.1.0-dev.0`) and a verified `package-lock.json`. Local development is verified with:

```bash
npm ci
npm run typecheck
npm run lint
npm run format:check
npm run geo:prepare
npm test
npm run geo:verify
npm run build
npm run test:e2e
```

Geographic preprocessing: `npm run geo:prepare`, `npm run geo:generate`, `npm run geo:verify`. Run `npm run verify` for the complete mandatory gate. `npm pack` produced a 717 kB tarball verified in isolated consumers; install locally with `npm install ./digital-network-earth-0.1.0-dev.0.tgz three@0.180.0`. The package is **not published** — do not attempt to install it from the public npm registry. Next.js consumers require the config documented in [INTEGRATION_GUIDE.md](docs/INTEGRATION_GUIDE.md).

##  Development Progress

The original 21-phase roadmap was consolidated into eight comprehensive phases by approved decision D-14, without reducing scope. Legacy-to-revised mapping is in [MASTER_IMPLEMENTATION_ROADMAP.md](docs/MASTER_IMPLEMENTATION_ROADMAP.md).

| Phase | Scope | Status |
|---|---|---|
| 00 / 00B / 00C | Historical preliminary phases | Complete |
| 01 | Master documentation, governance and architecture | Complete with limitations |
| 02 | Development infrastructure and geographic data processing | Complete with limitations |
| 03 | Globe foundation, continent particles, nodes, connections, transmission | Complete with limitations |
| 04 | Atmosphere, ocean depth, rotation and interaction | Complete with limitations |
| 05 | Core engine, public API, adapters, responsive rendering and recovery | Complete with limitations |
| 06 | Animated space background, premium demo, visual refinement, performance, accessibility, security | Complete with limitations |
| 07 | Packaging, tarball consumer verification, comprehensive testing, owner acceptance preparation | Complete with limitations — pending final CI |
| 08 | Publication, deployment and portfolio integration | Planned — three separate approval gates |

**Verified ID counts:** 112 requirements, 100 features (plus phase appendices), 168 test cases, 19 animations, **17 approved owner decisions** (D-15 visual gate superseded, D-16 hosting independence, D-17 animated background). See [IMPLEMENTATION_PROGRESS.md](docs/IMPLEMENTATION_PROGRESS.md).

**Verified tooling:** TypeScript 5.9.3, Three.js 0.180.0 (peer), Vite 8.4.4, Vitest 5.1.2, Playwright 1.66.0, ESLint 10.17.0, Prettier 3.10.3, Node.js 22.21.1, npm 11.11.0.

**Geographic data:** Natural Earth 1:50m public-domain land data; 1,421 polygons, 60,000 deterministic particles, 720,000-byte asset, SHA-256 `ef5bfa4fe0c1b30a2cedc22dca54dcd2a1ab12c78891a2e37d4fbb898c1318ae`; primary-source license evidence in [ASSET_AND_LICENSE_REGISTER.md](docs/ASSET_AND_LICENSE_REGISTER.md).

**Known limitations:** the original reference image has **not been supplied** (D-15 keeps work unblocked; final visual acceptance remains with the owner). The package is **not published** (name checked available, unreserved). GPU timer-query execution time is unavailable, so only CPU submission and displayed frame cadence are reported; no universal FPS guarantee is made. Screenshot evidence exists in `docs/Reports/Phase_03_Evidence` through `Phase_07_Evidence`. See [ISSUE_REGISTER.md](docs/ISSUE_REGISTER.md).

**Workflow note:** all owner decisions D-01 through D-14 are approved, including D-12 (phase commits/pushes), D-13 (README maintenance) and D-14 (eight-phase roadmap).

**Historical note:** [PROJECT_UNDERSTANDING_REPORT.md](docs/Reports/PROJECT_UNDERSTANDING_REPORT.md) is preserved from the introductory task, where it was created despite that task's original no-modification restriction. This disclosure is retained for governance documentation.

##  Documentation

| Document | Status |
|---|---|
| [AGENTS.md](AGENTS.md) | Available — permanent AI development governance |
| [MASTER_PROJECT_REQUIREMENTS.md](docs/MASTER_PROJECT_REQUIREMENTS.md) | Available — 112 testable requirements |
| [MASTER_FEATURE_REGISTER.md](docs/MASTER_FEATURE_REGISTER.md) | Available — 100 features |
| [MASTER_IMPLEMENTATION_ROADMAP.md](docs/MASTER_IMPLEMENTATION_ROADMAP.md) | Available — Phases 00–21 |
| [ARCHITECTURE_MASTER_SPECIFICATION.md](docs/ARCHITECTURE_MASTER_SPECIFICATION.md) | Available — module and ownership design |
| [VISUAL_MASTER_SPECIFICATION.md](docs/VISUAL_MASTER_SPECIFICATION.md) | Available — provisional visual requirements |
| [GEOGRAPHIC_DATA_SPECIFICATION.md](docs/GEOGRAPHIC_DATA_SPECIFICATION.md) | Available — Natural Earth pipeline |
| [RENDERING_MASTER_SPECIFICATION.md](docs/RENDERING_MASTER_SPECIFICATION.md) | Available — six rendering layers |
| [ANIMATION_MASTER_SPECIFICATION.md](docs/ANIMATION_MASTER_SPECIFICATION.md) | Available — 18 animation IDs |
| [NETWORK_SYSTEM_SPECIFICATION.md](docs/NETWORK_SYSTEM_SPECIFICATION.md) | Available — nodes, topology, paths |
| [PUBLIC_API_SPECIFICATION.md](docs/PUBLIC_API_SPECIFICATION.md) | Available — proposed API (not implemented) |
| [PERFORMANCE_MASTER_SPECIFICATION.md](docs/PERFORMANCE_MASTER_SPECIFICATION.md) | Available — measurement strategy |
| [TESTING_MASTER_SPECIFICATION.md](docs/TESTING_MASTER_SPECIFICATION.md) | Available — testing strategy |
| [SECURITY_MASTER_SPECIFICATION.md](docs/SECURITY_MASTER_SPECIFICATION.md) | Available — privacy and security |
| [PACKAGE_AND_DISTRIBUTION_SPECIFICATION.md](docs/PACKAGE_AND_DISTRIBUTION_SPECIFICATION.md) | Available — future npm package |
| [ASSET_AND_LICENSE_REGISTER.md](docs/ASSET_AND_LICENSE_REGISTER.md) | Available — asset provenance |
| [OWNER_DECISION_REGISTER.md](docs/OWNER_DECISION_REGISTER.md) | Available — D-01…D-13 approved |
| [ISSUE_REGISTER.md](docs/ISSUE_REGISTER.md) | Available — active and historical issues |
| [TEST_CASE_REGISTER.md](docs/TEST_CASE_REGISTER.md) | Available — 100 test cases (NOT RUN) |
| [IMPLEMENTATION_PROGRESS.md](docs/IMPLEMENTATION_PROGRESS.md) | Available — actual progress |
| [INTEGRATION_GUIDE.md](docs/INTEGRATION_GUIDE.md) | Available — integration patterns |
| [CONTRIBUTOR_GUIDE.md](docs/CONTRIBUTOR_GUIDE.md) | Available — contribution workflow |
| [PROJECT_UNDERSTANDING_REPORT.md](docs/Reports/PROJECT_UNDERSTANDING_REPORT.md) | Available — historical introductory report |
| [PHASE_01_REPORT.md](docs/Reports/PHASE_01_REPORT.md) | Available — Phase 01 report |
| [PHASE_02_REPORT.md](docs/Reports/PHASE_02_REPORT.md) | Available — Phase 02 report |
| [PHASE_02_CI_CORRECTION_REPORT.md](docs/Reports/PHASE_02_CI_CORRECTION_REPORT.md) | Available — CI correction report |
| [PHASE_03_REPORT.md](docs/Reports/PHASE_03_REPORT.md) | Available — historical BLOCKED report + reconciliation |
| [PHASE_03_FINAL_REPORT.md](docs/Reports/PHASE_03_FINAL_REPORT.md) | Available - Phase 03 implementation report |
| [PHASE_04_REPORT.md](docs/Reports/PHASE_04_REPORT.md) | Available - Phase 04 implementation report |

##  Contributing

Contributions are governed by [CONTRIBUTOR_GUIDE.md](docs/CONTRIBUTOR_GUIDE.md), including phase-based workflow, coding and shader conventions, testing and owner approval boundaries. No implementation phase is open yet; please open an issue rather than submitting code.

##  License

The project is licensed under the [MIT License](LICENSE). Third-party geographic data and assets are documented separately in [ASSET_AND_LICENSE_REGISTER.md](docs/ASSET_AND_LICENSE_REGISTER.md); MIT does not automatically apply to them. Geographic dataset licensing must be verified from primary sources before redistribution. The owner-provided reference image must not be redistributed without explicit permission.

##  Author

**Hariom Balang** — developer and project owner.

-  GitHub: https://github.com/hariom710
-  LinkedIn: https://www.linkedin.com/in/hariombalang/
-  Portfolio: https://github.com/hariom710/hariombalang

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&height=150&section=footer&color=gradient" alt="animated footer" />
</p>
