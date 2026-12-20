# PUBLIC_API_SPECIFICATION.md

**Phase 07 note:** `DigitalEarthScene` is loaded lazily from the `./react` entry, so the core and vanilla entries never evaluate React Three Fiber. The published export paths are `digital-network-earth`, `digital-network-earth/react` and `digital-network-earth/standalone`; declarations map to `dist/index.d.ts`, `dist/react.d.ts` and `dist/standalone/mount.d.ts` respectively.

**Phase 05 implemented API:** core exports `createDigitalEarth(config)` (synchronous, requires `config.landPositions`), `createDigitalEarthFromAsset(config)` (async, supports `config.assetUrl`), `mountDigitalEarth(container, config, options)` (standalone owned renderer), and lifecycle controls `updateConfig`, `setCustomNodes`, `setCustomConnections`, `pause`, `resume`, `reset`, `attachInteraction`, `setLayerVisible`, `setReducedMotion`, `getState`, `dispose`. React entry exports `<DigitalEarth />` and `<DigitalEarthScene />`. Config includes `preset`, `quality`, `camera`, `background`, `customNodes`, `customConnections`, `assetUrl` and all existing render categories. Structural updates (preset/quality/counts/custom data) rebuild the engine while preserving orientation; uniform-only updates apply in place. Scene-only mode never creates a renderer or RAF loop.

Proposed public API. **Not implemented in Phase 01.** Illustrative signatures below are design direction, not verified APIs. Implemented contracts must be published separately after Phase 11 verification.

## Core API direction

```typescript
createDigitalEarth(config: Partial<DigitalEarthConfig>): DigitalEarthInstance
```

| Member | Responsibility | Category |
|---|---|---|
| `group` | Root `THREE.Group` containing all layers | Scene-only + standalone |
| `update(patch)` | Validate and apply config changes | Both |
| `start()` / `stop()` | Control the frame loop | Standalone only |
| `pause()` / `resume()` | Freeze/restore animation clock | Both |
| `reset()` | Reset camera and rotation to defaults | Both |
| `dispose()` | Release library-owned resources | Both |

Methods with unclear ownership are intentionally excluded. Standalone renderer-specific methods (canvas sizing, renderer access) belong only to the standalone adapter.

## React API direction

```tsx
<DigitalEarth config={config} />
<DigitalEarthScene config={config} />
```

`DigitalEarth` owns its rendering container (one Canvas). `DigitalEarthScene` must be rendered inside an existing React Three Fiber Canvas and must not create another Canvas. Both accept the same typed config.

## Configuration categories

| Category | Proposed properties (type) | Provisional default | Range / validation | Runtime update | Structural rebuild |
|---|---|---|---|---|---|
| globe | radius, position, orientation | radius 1 | >0; vec3 finite | Yes | Radius only |
| ocean | color, opacity | `#070A13`, 1 | hex; [0,1] | Yes | No |
| continents | density, size, colors, twinkle | preset-derived | bounded counts; [0,1] | Partial | Density yes |
| nodes | count, size, pulse, movement, custom | preset-derived | bounded; valid coords | Partial | Count yes |
| connections | density, thickness, opacity, arcHeight, topology | preset-derived | bounded; enum | Partial | Topology yes |
| transmission | speed, direction, frequency, size, trail | enabled | >=0; enum; [0,1] | Yes | No |
| atmosphere | intensity, color | moderate | [0,1]; hex | Yes | No |
| colors | palette object | Reference Network (provisional) | hex values | Yes | No |
| rotation | enabled, speed, direction, damping | enabled, 1, forward | finite; enum; [0,1] | Yes | No |
| camera | fov, near, far, position, limits | 45, 0.1, 200 | finite; near<far | Partial | No |
| controls | drag, touch, zoom, zoomLimits | enabled; zoom off | booleans; finite | Yes | No |
| rendering | transparentBackground, dpr, antialias | true, [1,1.5], false | booleans/ranges | Partial | No |
| quality | preset 'low'|'balanced'|'high'|'ultra'|'custom' | balanced | enum | Yes | Density changes |
| customNetworkData | nodes[], connections[] | empty | validated contracts | Yes | Yes |
| accessibility | reducedMotion behavior | respect OS | enum | Yes | No |

## Validation and behavior

- Merge partial config with exported defaults; deep-merge nested objects; arrays replace.
- Validate numeric ranges, coordinate bounds, hex colors, enums, node/connection relationships and counts.
- Invalid input: throw a typed `ConfigError` with path and reason; never silently coerce unsafe values.
- Unknown properties: rejected by default with a documented error; consumer may disable strictness.
- Immutable by convention: the library copies input where needed; returning config clones prevents accidental mutation.
- Presets are exported objects; default config is exported.
- Events/callbacks: limited to lifecycle/context events with typed payloads; no per-frame callbacks.
- No dynamic code evaluation; `metadata` fields are opaque data only.

## Entry points (planned)

| Entry | Contains | React required |
|---|---|---|
| `digital-network-earth` | Core engine, geography, config, types | No |
| `digital-network-earth/react` | Standalone and scene-only React adapters | Yes (peer) |

Tree-shaking via `sideEffects: false` where safe; Three.js externalized. Final availability validated by npm pack in Phase 17. No package.json is created in Phase 01.
