# ARCHITECTURE_MASTER_SPECIFICATION.md

**Phase 04 implementation:** added `src/animation/rotation-controller.ts`, `src/interaction/pointer-interaction.ts`, atmosphere and ocean shader modules. `attachInteraction(element)` binds pointer listeners only to the designated canvas and is disposed by ResourceManager. Core remains React-free and hosting-independent (D-16); no server, SDK or runtime service was introduced.

**Phase 03 implementation:** added `src/config`, `src/animation`, `src/network`, `src/core`, `src/rendering/{ocean,continents,nodes,connections,transmission}`, `src/shaders`, `src/types` and a `createGlobeEngine` core that has no React import. `ResourceManager` tracks only library-owned GPU resources. The development preview owns the single renderer loop; core layers accept externally driven time. D-16 hosting independence is preserved — no hosting SDK, server, key or runtime network call exists in the library.

Proposed system architecture. Nothing in this document is implemented during Phase 01. See `docs/MASTER_PROJECT_REQUIREMENTS.md` for requirement IDs and `docs/MASTER_FEATURE_REGISTER.md` for feature IDs.

## Principles

Framework-independent core; explicit ownership boundaries; modular rendering layers; deterministic data processing; GPU-first animation; minimal runtime dependencies; strongly typed public contracts; predictable lifecycle; testable subsystems; no duplicate animation loops. Dependency direction is strictly one-way — core never imports adapters.

## Module responsibilities and dependency direction

| Module | Responsibility | Depends on |
|---|---|---|
| Core engine | Owns the shared group, instance lifecycle, frame coordinator | config, lifecycle, animation clock |
| Scene group manager | Single parent group so layers rotate together | core |
| Configuration system | Typed defaults, merge, validation, runtime updates, presets | types, utils |
| Geographic data loader | Loads bundled compact geographic assets | config, geography |
| Coordinate conversion | lon/lat ↔ vector, normalization, great-circle math | utils |
| Particle generator | Deterministic land sampling with density correction | geography, config |
| Ocean renderer | Sphere mesh, depth behavior, ocean material | rendering, config |
| Continent renderer | Points + shader attributes for land particles | rendering, particle generator |
| Node renderer | Instanced or Points nodes, pulse and motion attributes | rendering, network |
| Topology generator | Bounded neighbor graphs and polygonal structures | network, config |
| Connection renderer | Batched curved line/ribbon geometry | rendering, topology |
| Transmission renderer | GPU-interpolated particles along connection paths | rendering, connections |
| Atmosphere renderer | Fresnel shell, additive glow | rendering, config |
| Animation clock | Single authoritative elapsed/delta source | core |
| Rotation controller | Auto-rotation, damping, resumption, continuity | clock, config |
| Interaction controller | Mouse/touch input, optional zoom, reset | rotation, camera |
| Camera controller | Framing, limits, programmatic control | config, interaction |
| Quality manager | Explicit presets; no viewport-based downgrade | config |
| Resource manager | Tracks and disposes library-owned resources | all renderers |
| Responsive manager | Container observation and resize | core, renderer adapters |
| WebGL recovery manager | Context loss/restoration handling | renderer adapters |
| Standalone adapter | Creates renderer/canvas, owns lifecycle | core, resource manager |
| React adapter | Thin standalone component wrapper (React only) | standalone adapter |
| R3F scene adapter | Injects group into existing Canvas via `useThree()` | core, R3F |
| Demo application | Playground UI, separate from engine | adapters |
| Testing utilities | Deterministic fixtures and harnesses | core |

```text
config/types/utils
        ↓
geography → network → rendering layers
        ↓
   core engine + animation clock
        ↓
 lifecycle / interaction / quality
        ↓
 adapters (standalone | react | r3f)
        ↓
       demo / tests
```

No module imports from a layer below it in this diagram. Adapters are never imported by core.

## Recommended source structure

```text
src/
├── core/          engine, group, frame coordinator
├── config/        defaults, validation, merge, presets
├── geography/     loader, coordinates, sampling
├── rendering/     ocean, continents, nodes, connections, transmission, atmosphere
├── network/       topology, paths, node/connection contracts
├── animation/     clock, rotation controller
├── interaction/   pointer, touch, camera
├── lifecycle/     resources, responsive, WebGL recovery
├── adapters/      standalone, react
├── shaders/       GLSL sources
├── presets/       visual presets
├── types/         public and internal types
└── utils/         math, determinism, validation helpers
```

Only create these directories when implementation begins. Phase 01 creates no source files.

## Flows

**Initialization:** resolve config → validate → load bundled geography → build shared group → construct layers in order (ocean, continents, nodes, connections, transmission, atmosphere) → attach clock → start loop.

**Config update:** validate patch → classify uniform-only vs structural → update uniforms or rebuild only affected geometry → preserve object identity where possible → never recreate whole scene.

**Frame update:** read clock → rotation controller → layer uniform updates → renderer draw. No React state updates, no geometry reconstruction.

**Pause/resume:** stop clock advancement while preserving elapsed phase; resume without orientation jump.

**Reset:** restore camera and rotation defaults; keep animation continuity.

**Disposal:** stop loop → remove listeners → dispose library-owned geometries/materials/shaders → detach from consumer scene → clear references. Consumer-owned renderer, camera, scene and controls are never disposed.

## Ownership

| Resource | Library-owned | Consumer-owned |
|---|---|---|
| Shared group, layer geometries/materials | Yes | No |
| Renderer/canvas in standalone adapter | Yes | No |
| Renderer/canvas in scene-only adapter | No | Yes |
| Camera and controls in scene-only adapter | No | Yes |
| Geographic bundled data | Yes | No |
| Custom user nodes/connections | No | Yes |
| Host page layout and CSS | No | Yes |

## Key decisions

- One animation clock per instance; no per-particle timers.
- One shared group for all layers; rotation applied once.
- Three.js externalized from distribution; React optional via entry points.
- Draw calls minimized via Points, InstancedMesh and batched LineSegments/ribbons.
- No nested Canvas; scene-only adapter is the preferred portfolio path.

Risks and alternatives are evaluated in the layer-specific specifications.
