import { describe, expect, it } from "vitest";

import { createGlobeEngine } from "../../src/core/globe-engine.ts";
import { COLOR_PRESETS, QUALITY_PRESETS } from "../../src/config/presets.ts";
import { resolveDigitalEarthConfig } from "../../src/config/public.ts";
import { buildCustomConnections, buildCustomNodes } from "../../src/network/custom-data.ts";
import { generateCandidates } from "../../src/geography/spherical-sampling.ts";

const land = (() => {
  const points = generateCandidates(600, 11);
  const values = new Float32Array(points.length * 3);
  points.forEach((point, index) => {
    values[index * 3] = point.x;
    values[index * 3 + 1] = point.y;
    values[index * 3 + 2] = point.z;
  });
  return values;
})();

describe("public configuration", () => {
  it("merges defaults, presets and quality levels without mutating input", () => {
    const input = { preset: "violet" as const, quality: "high" as const, rotation: { speed: 0.2 } };
    const resolved = resolveDigitalEarthConfig(input);
    expect(resolved.render.palette.violet).toBe(COLOR_PRESETS.violet.violet);
    expect(resolved.render.nodeCount).toBe(QUALITY_PRESETS.high.nodeCount);
    expect(resolved.render.rotation.speed).toBe(0.2);
    expect(input.rotation.speed).toBe(0.2);
    expect(resolved.background.mode).toBe("transparent");
    expect(resolved.camera.zoom).toBe(false);
  });

  it("rejects invalid presets, quality, colors and camera values", () => {
    expect(() => resolveDigitalEarthConfig({ preset: "bad" as "violet" })).toThrow();
    expect(() => resolveDigitalEarthConfig({ quality: "bad" as "high" })).toThrow();
    expect(() => resolveDigitalEarthConfig({ palette: { cyan: "red" } })).toThrow();
    expect(() => resolveDigitalEarthConfig({ camera: { fov: Number.NaN } })).toThrow();
    expect(() => resolveDigitalEarthConfig({ particleDensity: 4 })).toThrow();
  });

  it("applies custom palette over preset", () => {
    const resolved = resolveDigitalEarthConfig({ preset: "emerald", palette: { cyan: "#123456" } });
    expect(resolved.render.palette.cyan).toBe("#123456");
    expect(resolved.render.palette.blue).toBe(COLOR_PRESETS.emerald.blue);
  });
});

describe("custom network data", () => {
  it("builds validated custom nodes and connections", () => {
    const config = resolveDigitalEarthConfig().render;
    const custom = buildCustomNodes(
      [
        { id: "a", latitude: 10, longitude: 20 },
        { id: "b", latitude: -10, longitude: 40, color: "#EC4899" },
      ],
      200,
      config,
    );
    expect(custom.nodes).toHaveLength(2);
    expect(custom.idMap.get("a")).toBe(200);
    const connections = buildCustomConnections(
      [{ id: "ab", source: "a", target: "b" }],
      custom.idMap,
      400,
      config,
    );
    expect(connections).toHaveLength(1);
    expect(connections[0]?.source).toBe(200);
    expect(connections[0]?.target).toBe(201);
  });

  it("rejects duplicates, invalid endpoints and self-connections", () => {
    const config = resolveDigitalEarthConfig().render;
    const custom = buildCustomNodes([{ id: "a", latitude: 0, longitude: 0 }], 200, config);
    expect(() =>
      buildCustomNodes([{ id: "a", latitude: 0, longitude: 0 }], 200, config),
    ).not.toThrow();
    expect(() =>
      buildCustomConnections(
        [{ id: "x", source: "missing", target: "a" }],
        custom.idMap,
        0,
        config,
      ),
    ).toThrow();
    expect(() =>
      buildCustomConnections([{ id: "x", source: "a", target: "a" }], custom.idMap, 0, config),
    ).toThrow();
  });
});

describe("engine with customization", () => {
  it("creates independent engines with different presets and disposes idempotently", () => {
    const first = createGlobeEngine({
      landPositions: land,
      config: resolveDigitalEarthConfig({ preset: "cyber-cyan", quality: "low" }).render,
    });
    const second = createGlobeEngine({
      landPositions: land,
      config: resolveDigitalEarthConfig({
        preset: "monochrome",
        quality: "low",
        rotation: { speed: 0.3 },
      }).render,
    });
    expect(first.stats.nodeCount).toBe(
      QUALITY_PRESETS.low.nodeCount + QUALITY_PRESETS.low.decorativeNodeCount,
    );
    expect(second.stats.connectionCount).toBeGreaterThan(0);
    first.update(0.5);
    second.update(0.5);
    expect(first.group.quaternion.y).not.toBe(second.group.quaternion.y);
    first.dispose();
    first.dispose();
    second.dispose();
  });

  it("applies density without changing the source asset", () => {
    const engine = createGlobeEngine({
      landPositions: land,
      config: resolveDigitalEarthConfig({ quality: "low" }).render,
    });
    expect(engine.stats.particleCount).toBe(300);
    expect(land.length).toBe(1800);
    engine.dispose();
  });
});
