# PERFORMANCE_MASTER_SPECIFICATION.md

**Phase 04 measured preview (SwiftShader):** draw calls 6 (was 5); points 64,128; triangles 18,472 (was 12,456); initialization ~1,073 ms; average CPU frame ~5.43 ms under 1 worker. Hardware probe with Chrome D3D11 flags reported `ANGLE (AMD, AMD Radeon(TM) Graphics, Direct3D11 vs_5_0)` — hardware WebGL is available on this machine, but in-app performance measurements were software-rendered; no GPU timing or FPS claim. Workers reduced to 1 after contention timeouts.

**Phase 03 measured preview (headless Chromium, SwiftShader software renderer — NOT GTX 1650):** initialization 920.9 ms (asset fetch + shader compile); average CPU frame 2.8 ms; draw calls 5; rendered points 64,128; triangles 12,456; particle count 60,000; nodes 178; connections 395; transmission points 3,950. Viewport tests covered 320–1920 px at DPR 1. These are software-rendering measurements and must not be extrapolated to GPU hardware or FPS guarantees. Frame-time percentiles, heap and disposal memory comparisons remain for Phase 06/15.

Performance engineering strategy. **Phase 02 geographic measurements (Node 22.21.1, Windows 11):** source GeoJSON 1,636,166 bytes; 1,421 polygons, 1,422 rings, 60,669 vertices; 240,000 candidates → 68,970 accepted land candidates → 60,000 particles; asset 720,000 bytes; verified SHA-256 `ef5bfa4fe…`; repeat generation byte-identical; unit suite 25 tests in ~0.37 s, integration 2 tests in ~0.36 s, browser smoke ~0.39 s, Vite build ~0.03 s. These are preprocessing/tooling measurements only — **no rendering, frame-time or FPS measurements exist**. No numeric frame budgets are final; no universal 60 FPS guarantee.

## Priority order

1. Preserve visual fidelity.
2. Preserve required animations.
3. Reduce initialization latency.
4. Maintain smooth frame delivery.
5. Minimize CPU overhead.
6. Minimize GPU overhead.
7. Minimize allocation and memory growth.
8. Ensure reliable disposal.

## Measurement plan

| Metric | Method | When |
|---|---|---|
| Cold initialization | Perf timer from module import to first frame | Phase 15 |
| Warm initialization | Repeat after cached assets | Phase 15 |
| First rendered frame | Timestamp of first draw | Phase 15 |
| First interactive frame | Input-ready timestamp | Phase 15 |
| Average frame time | RAF sampling over fixed scenario | Phase 15 |
| Frame-time percentiles | p50/p95/p99 | Phase 15 |
| Frame drops | Count beyond budget threshold | Phase 15 |
| CPU utilization | Profiler | Phase 15 |
| GPU utilization | Vendor tools where available | Phase 15 |
| Draw calls | Renderer info | Each rendering phase |
| Triangles / points | Renderer info | Each rendering phase |
| GPU resource counts | Geometry/material/texture counts | Phase 15 |
| JS heap | `performance.memory` / profiler | Phase 15 |
| Package and gzip size | Build output | Phase 17 |
| Geographic asset size | File measurement | Phase 03/17 |
| Memory after disposal | Heap comparison | Phase 15 |
| Multiple instances | Benchmark N instances | Phase 15 |
| Context recovery | Recovery timing | Phase 13 |

## Quality presets

| Preset | Intended use | Selection |
|---|---|---|
| low | Constrained embedded containers | Explicit consumer choice |
| balanced | Default | Library default, measured |
| high | Full-screen desktop | Explicit consumer choice |
| ultra | High-fidelity showcase / capture | Explicit consumer choice |
| custom | Per-property overrides | Consumer config |

Quality is never selected automatically from viewport width. Reduced-motion preference may reduce decorative motion but does not silently downgrade visual quality (AR-14).

## Optimization techniques

- Single clock and one frame loop per instance.
- BufferGeometry, typed arrays, packed attributes.
- Points for land/particles; InstancedMesh for nodes where justified.
- Batched connections and ribbons; avoid native-line-width dependence.
- Shader-side animation; uniforms updated once per frame.
- Shared geometries/materials; avoid per-frame creation.
- Cached deterministic geography; offline assets.
- Device pixel ratio controlled by adapter.
- Strict disposal of library-owned resources.
- Deferred heavy initialization in host integrations where appropriate.

## Prohibited shortcuts

Removing required animations, lowering default density solely for mobile, replacing real-time rendering with static assets, unsupported FPS claims, unmeasured post-processing, per-particle timers, per-frame React state updates, geometry reconstruction per frame.

## Budget establishment

After Phase 14, measure on the documented GTX 1650/Chrome environment and at least one mid-tier mobile device. Record numeric budgets in an updated version of this document during Phase 15. Until then all budgets are provisional and unmeasured.
