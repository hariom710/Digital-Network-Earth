# RENDERING_MASTER_SPECIFICATION.md

**Phase 04 implementation:** ocean now uses a custom ShaderMaterial with view-dependent diffuse and rim shading over the dark ocean color; a dedicated Fresnel atmosphere shell (radius 1.028, FrontSide, additive, depthWrite off, depthTest on) adds a subtle blue/cyan rim. Initial oversized ring was corrected by reducing radius/intensity from 1.115/0.85 to 1.028/0.42. Total draw calls rose from 5 to 6; no post-processing.

**Phase 03 implementation:** ocean uses a 48×32 sphere with depth writing; continents use one BufferGeometry + Points with custom vertex/fragment shaders and soft circular falloff; nodes use one Points batch with shader pulse and additive blending; connections use one batched ribbon mesh (12 samples per path, double-sided additive) whose vertex shader recomputes curved paths from shared GLSL; transmission uses one Points batch with analytic head/tail interpolation on the same path function. Shared GLSL (`src/shaders/common.ts`) guarantees identical motion and arc math across layers. Five draw calls total; no post-processing. Atmosphere shell remains Phase 04.

Rendering design for all six layers. Proposed only; no shaders or geometry are implemented in Phase 01.

## Ocean layer

- Sphere geometry sized from `globe.radius`; configurable ocean color and opacity.
- `depthTest: true`; `depthWrite: true`; back-face handling to prevent rear-side leakage.
- Material options: basic/shaded with subtle gradient; no full-screen post-processing requirement.
- Transparent background compatibility: alpha preserved; no opaque backing plane.
- Owned by the library; disposed on teardown.

## Continent particle layer

- One `BufferGeometry` + `Points` object, not thousands of meshes.
- Attributes: position (vec3), color (vec3), size (float), phase (float), optional altitude.
- Vertex shader: size attenuation, optional twinkle from shared time uniform.
- Fragment shader: soft circular falloff and glow; no square point artifacts.
- Depth testing enabled; depth writing disabled for additive glow where appropriate.
- Density/size/color controls update attributes or uniforms without full rebuild where possible.

## Node layer

- Evaluate `InstancedMesh` (glow quads/sprites) versus GPU `Points`.
- Attributes: position, altitude, size, color, pulse phase, motion parameters, visibility.
- Pulse computed in shader from shared clock; no per-node timers.
- Moving decorative nodes use deterministic shader displacement or a single CPU typed-array pass.
- Geographic nodes remain anchored unless explicitly configured to move.

## Connection layer

- Evaluate native `LineSegments`, shader-based thick lines, ribbon geometry and curved arc sampling.
- Native WebGL line width is not portable: prefer screen-space quads/ribbons for thickness (NR-10).
- One batched geometry for all connections; per-vertex attributes for path parameters, intensity and phase.
- Curved paths: great-circle base with elevation profile; handle short, long, antipodal and duplicate endpoints.
- Intensity animation driven by shared time uniform.
- Blending: additive for glow; depth test on; depth write off for overlays; explicit render order.

## Transmission layer

- Particles parameterized by connection index, normalized path position, direction and phase.
- Position computed by shader interpolation along the same curve function used by the connection layer (NR-07).
- Head bright with highlight color; trail as a short gradient behind the head.
- Speed/direction/frequency/size configurable; no individual JS timers.
- Synchronized with moving endpoints through shared path parameters only.

## Atmosphere layer

- Transparent shell slightly larger than the globe; Fresnel rim factor from view/normal dot product.
- Additive blending, depth write off, depth test on; render after globe layers.
- No mandatory fullscreen bloom; only add measured post-processing with justification.
- Intensity and color configurable.

## Shared rendering requirements

| Topic | Requirement |
|---|---|
| Draw calls | Minimize via batching; measure each layer |
| Geometry | BufferGeometry with typed arrays; no per-frame reconstruction |
| Materials | Shared where possible; uniform updates preferred |
| Attributes | Packed and typed; stable layout across update paths |
| Uniforms | Single shared time uniform; update once per frame |
| Render order | Ocean → continents → connections → transmission → nodes → atmosphere (final order verified visually) |
| Depth | Explicit test/write per layer |
| Transparency | Additive glow layers must not occlude incorrectly |
| Color space | Document renderer color-space and tone-mapping compatibility |
| DPR | Controlled via renderer/adapter configuration (PR-12) |
| Disposal | Dispose all library-owned geometries/materials/shaders |

No unsupported frame-rate guarantee is made; budgets are set after measurement (Phase 15).
