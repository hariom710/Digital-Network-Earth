# VISUAL_MASTER_SPECIFICATION.md

**D-15 (APPROVED):** visual implementation proceeds from this specification and the approved master documents without the original reference image. "Provisional" marks values that must still be refined if the owner later supplies the image; it is no longer an implementation blocker. No pixel-perfect claim is made, no substitute image is used and no reference asset is redistributed.

**Phase 04 visual result:** atmosphere reads as a subtle rim rather than an opaque shell; ocean retains dark character with restrained depth shading. Before/after screenshots are in `docs/Reports/Phase_04_Evidence/` (`01-baseline-phase03.png`, `02-combined-globe.png`, `03-atmosphere-disabled.png`). No pixel-perfect claim; owner visual acceptance remains separate.

**Phase 03 visual result (D-15):** implemented palette uses provisional Reference Network values; observed live rendering shows accurate Asian landmasses, dark ocean, cyan-dominant continents with violet/magenta accents, visible node glow, thin curved connections and traveling pulses. An initial saturation defect (large white node blobs) was found by screenshot inspection and corrected by reducing point-size scaling and additive intensity; final screenshots are in `docs/Reports/Phase_03_Evidence/`. No pixel-perfect claim or reference analysis is possible without the owner image. Atmosphere, final depth polish and premium demo remain Phase 04/06.

Intended visual appearance. **All visual requirements are PROVISIONAL** until the owner supplies `docs/references/earth-reference.webp` (D-02). No reference image has been inspected; no screenshots exist; no pixel-perfect match is claimed; no substitute image is authorized.

## Visual target

A premium futuristic digital communication network shaped as Earth: dark planet, luminous land particles, glowing network nodes, interconnected arcs, traveling data pulses and a soft atmospheric rim, over a transparent background with strong 3D depth.

## Layer composition

1. **Dark ocean sphere** — near-black (`#070A13` proposed), correct silhouette, no rear-side leakage, subtle depth gradient.
2. **Continent particles** — thousands of small luminous points following real coastlines; cyan/blue/violet/magenta gradient with pale highlights.
3. **Network nodes** — bright points on and slightly above the surface; visibly brighter than land particles; pulsating.
4. **Connections** — thin luminous lines forming triangles and polygons; both surface-following and elevated arcs.
5. **Data transmission** — bright traveling heads with fading trails along actual curves.
6. **Atmosphere** — soft rim glow, strongest at silhouette edges; no mandatory fullscreen bloom.

## Reference Network preset (provisional)

| Role | Color | Use |
|---|---|---|
| Cyan | `#22D3EE` | Primary land and node accent |
| Blue | `#3B82F6` | Secondary land/connection |
| Violet | `#8B5CF6` | Depth and connection accent |
| Magenta | `#EC4899` | Highlight nodes and trails |
| Highlight | `#F5D0FE` | Brightest pulse/head |
| Ocean | `#070A13` | Sphere base |

Colors are starting values only; final values must be refined against the actual reference.

## Additional planned presets

Cyber Cyan (monochrome cyan emphasis), Violet (violet/magenta emphasis), Emerald (green-teal), Monochrome (single hue), Custom (consumer palette). All planned; none implemented.

## Appearance requirements

| Aspect | Provisional requirement | Reference status |
|---|---|---|
| Geographic fidelity | Real coastlines, major islands, Antarctica | Needs reference comparison |
| Particle appearance | Small, bright, soft-edged points; no hard squares | Needs reference comparison |
| Particle distribution | Even coverage, reduced polar clustering, no artificial outlines | Geometry-verifiable |
| Color blending | Smooth spatial gradient across landmasses | Needs reference comparison |
| Node prominence | Clearly brighter and larger than land particles | Needs reference comparison |
| Connection visibility | Visible but subordinate to nodes | Needs reference comparison |
| Connection elevation | Arcs rise above surface; local links hug surface | Needs reference comparison |
| Light trails | Head brighter than tail; tail fades smoothly | Needs reference comparison |
| Atmospheric intensity | Soft, not overpowering silhouette | Needs reference comparison |
| Ocean darkness | Dark enough for particles to dominate | Needs reference comparison |
| Globe silhouette | Clean circular edge, slight rim glow | Needs reference comparison |
| Visual balance | No hemisphere visually empty or overloaded | Needs reference comparison |
| Transparency | Transparent background; no opaque backing plane | Testable |
| Depth perception | Overlap/occlusion correct during rotation | Testable visually |
| Camera composition | Globe centered with margin in host container | Testable |
| Rotation behavior | All layers rotate together without drift | Testable |
| Interaction behavior | Drag/zoom preserve depth and glow consistency | Testable |
| Responsive consistency | Same visual language from 320px to 3840px | Testable |

## Prohibited substitutes

No static image, GIF, video, flat SVG globe, rotating texture or hand-drawn continents. No reference-image reuse as globe texture. No downloading or redistributing the reference asset without permission.

## Verification path

Automated visual regression uses deterministic config and fixed camera/time; owner visual approval remains a separate subjective gate (Phase 19). Automated screenshots are evidence of rendering, not of owner acceptance.
