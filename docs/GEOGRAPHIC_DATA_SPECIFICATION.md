# GEOGRAPHIC_DATA_SPECIFICATION.md

Geographic pipeline design. No dataset has been downloaded and no primary-source license verification has been performed in Phase 01. Do not claim verification until evidence is recorded in `docs/ASSET_AND_LICENSE_REGISTER.md`.

## Dataset evaluation

| Dataset | Resolution | Accuracy | Size | Format | Preprocessing | Suitability |
|---|---|---|---|---|---|---|
| Natural Earth | 1:110m | Coarse | Small | Shapefile/GeoJSON | Low | Fallback only if visually acceptable |
| Natural Earth | 1:50m | Good | Moderate | Shapefile/GeoJSON | Moderate | **Initial default candidate** |
| Natural Earth | 1:10m | High | Large | Shapefile/GeoJSON | Higher | High-fidelity evaluation |
| TopoJSON derivative of Natural Earth | 110m/50m | Same source | Compact | TopoJSON | Low | Alternative delivery format |
| OSM / GADM | Variable | High | Large | Various | High | Not default; licensing/attribution burden |

## Required verification before use

1. Confirm official Natural Earth source and dataset version.
2. Obtain primary-source licensing statement (public domain) and record exact URL and retrieval date.
3. Record source checksum (SHA-256) and bundled asset checksum.
4. Confirm redistribution terms permit bundling in an MIT-licensed package.
5. Record evidence in `docs/ASSET_AND_LICENSE_REGISTER.md`.

## Preprocessing pipeline (Phase 03)

1. Acquire land and coastline polygons at selected resolution.
2. Parse polygon, multipolygon and hole rings; preserve topology.
3. Normalize longitude to [-180, 180]; validate latitude [-90, 90].
4. Detect and split antimeridian-crossing segments.
5. Build land containment index for point-in-polygon testing.
6. Generate deterministic samples with fixed seeds.
7. Apply latitude-density correction (`cos(lat)` weighting) to avoid polar clustering.
8. Apply minimum-spacing/jitter to avoid visible gridding without inventing shapes.
9. Convert samples to unit-sphere vectors with documented orientation convention.
10. Pack into compact typed arrays (positions, colors, phases).
11. Emit manifest: source, version, checksum, counts, seed, bounds.
12. Verify reproducibility by rebuilding and comparing hashes.

## Sampling requirements

- Deterministic for a given seed and density.
- Land containment tested before accepting a point.
- Include Antarctica and major islands; no arbitrary exclusion polygons.
- No random ellipses, hand-drawn outlines or invented continent shapes.
- Density configurable; maximum counts bounded (PR-04).
- Distribution must not cluster unnaturally at poles (GR-08).

## Coordinate conventions

- Longitude: [-180, 180], east positive; normalization tested at ±180 and antimeridian.
- Latitude: [-90, 90], north positive; poles validated.
- Vector convention: unit sphere with documented axis mapping; single conversion function used by all layers.
- Great-circle interpolation for paths; antipodal and duplicate endpoints handled explicitly.

## Output assets

Compact binary or JSON typed arrays bundled offline; no runtime dataset downloads (SR-02). Asset size measured and recorded in Phase 15. Preprocessing script reproducible and versioned.

## Regression tests

Coordinate normalization, latitude validation, antimeridian split, hole handling, island inclusion, polar inclusion, seed reproducibility, density correction, point containment, asset hash reproducibility. All tests NOT RUN until Phase 03.
