# NETWORK_SYSTEM_SPECIFICATION.md

**Phase 03 implementation:** 130 geographic nodes sampled deterministically from the land asset plus 48 decorative nodes; bounded nearest-neighbour topology with degree limit 5 and total cap 620 produced 395 unique connections, including a deterministic 8-node polygonal ring. Endpoints and traveling particles share `motionPosition`/`arcPoint` GLSL functions, so moving decorative nodes keep connections and trails attached. Node/connection contracts are typed in `src/network/types.ts`; custom user topology remains Phase 12.

Network topology and data contracts. Proposed only; no implementation in Phase 01.

## Node categories

| Category | Behavior | Anchoring |
|---|---|---|
| Geographic | Created from valid latitude/longitude | Fixed to surface unless explicitly configured to move |
| Decorative | Deterministic, bounded drift near surface | Not tied to a real location |
| Custom | Consumer-supplied with validation | Fixed unless explicitly configured to move |

## Node data contract

```text
Node {
  id: string            stable identifier
  kind: 'geo'|'decorative'|'custom'
  latitude?: number     [-90, 90]
  longitude?: number    [-180, 180]
  altitude: number      surface offset, bounded
  position: vec3        derived, not user-authored
  color: color
  size: number          bounded
  intensity: number     [0, 1]
  pulsePhase: number    deterministic seed-derived
  motion?: { amplitude, speed, axis }   optional, bounded
  metadata?: unknown    consumer data, never executed
}
```

Validation: unique IDs, valid coordinates, bounded altitude/size/intensity/motion, no harmful content in metadata. Custom node counts bounded (SR-06).

## Connection data contract

```text
Connection {
  id: string
  source: nodeId
  target: nodeId
  pathType: 'surface'|'arc'|'great-circle'
  elevation: number       bounded
  thickness: number       bounded
  color: color
  intensity: number       [0, 1]
  direction: 'forward'|'reverse'|'both'
  transmission: { speed, frequency, size, trail }
}
```

Validation: endpoints exist, no self-loop unless explicitly allowed, duplicates handled, counts bounded, elevation limits, direction enum.

## Topology generation

- Bounded nearest-neighbor selection using geographic distance and spatial partitioning.
- Maximum degree per node (configurable, bounded).
- Maximum total connections (configurable, bounded).
- Deterministic seeding for reproducible topology.
- Triangle and polygon construction from local neighbor sets, bounded by degree and count.
- Custom user topology replaces or augments generated topology under explicit config.
- No all-to-all growth; no unbounded loops.

## Path architecture

- Shared deterministic path function: `path(nodeA, nodeB, t) → vec3`.
- Great-circle interpolation for surface paths; elevated arcs add a smooth height profile peaking at midpoint.
- Nearby endpoints: short arc with small elevation.
- Distant endpoints: longer arc; elevation bounded by config.
- Antipodal endpoints: choose a deterministic perpendicular axis to avoid degeneracy.
- Duplicate endpoints: reject or collapse with a documented rule.
- Invalid references: validation error, never runtime exception.
- Moving endpoints: recompute path endpoints from the single shared node-position array; connections and data particles read the same array in the same frame.

## Synchronization strategy

1. Node renderer writes current positions into one typed array per frame only when movement is enabled.
2. Connection renderer reads that array to build/update curve parameters (same path function).
3. Transmission renderer interpolates `t` along the same curve parameters in the shader.
4. One clock drives all phases; no independent timers.
5. Surface-following and elevated connections use the same function with different elevation profiles.

This avoids per-pair CPU work every frame for static topology and keeps moving endpoint behavior correct.

## Acceptance

Graph degree bounds, determinism, path geometry for edge cases, endpoint synchronization, custom topology validation, draw-call bound. Tests: see `docs/TEST_CASE_REGISTER.md` (network cases) and animation cases A-06/A-09/A-17 mapping.
