import { describe, expect, it } from "vitest";

import { AnimationClock } from "../../src/animation/animation-clock.ts";
import { DEFAULT_RENDER_CONFIG, resolveRenderConfig } from "../../src/config/visual.ts";
import { generateCandidates } from "../../src/geography/spherical-sampling.ts";
import { generateNodes } from "../../src/network/node-generator.ts";
import { evaluateMotion, evaluatePath } from "../../src/network/path-evaluator.ts";
import { generateTopology } from "../../src/network/topology-generator.ts";
import { ResourceManager } from "../../src/core/resource-manager.ts";

const land = (() => {
  const points = generateCandidates(1200, 42);
  const values = new Float32Array(points.length * 3);
  points.forEach((point, index) => {
    values[index * 3] = point.x;
    values[index * 3 + 1] = point.y;
    values[index * 3 + 2] = point.z;
  });
  return values;
})();

describe("animation clock", () => {
  it("advances by elapsed time and clamps large jumps", () => {
    const clock = new AnimationClock();
    clock.update(0);
    expect(clock.update(16).delta).toBeCloseTo(0.016, 6);
    expect(clock.update(100000).delta).toBeLessThanOrEqual(0.1);
  });

  it("preserves phase across pause and resume", () => {
    const clock = new AnimationClock();
    clock.update(0);
    clock.update(100);
    const before = clock.elapsed;
    clock.pause();
    clock.update(500);
    expect(clock.elapsed).toBe(before);
    clock.resume();
    clock.update(600);
    expect(clock.delta).toBe(0);
  });

  it("supports deterministic time injection and reset", () => {
    const clock = new AnimationClock();
    clock.setTime(12.5);
    expect(clock.elapsed).toBe(12.5);
    clock.reset();
    expect(clock.elapsed).toBe(0);
  });
});

describe("render configuration", () => {
  it("validates ranges and rejects invalid values", () => {
    expect(resolveRenderConfig({ particleSize: 3 }).particleSize).toBe(3);
    expect(() => resolveRenderConfig({ nodeCount: -1 })).toThrow();
    expect(() => resolveRenderConfig({ seed: Number.NaN })).toThrow();
    expect(() =>
      resolveRenderConfig({ palette: { ...DEFAULT_RENDER_CONFIG.palette, cyan: "red" } }),
    ).toThrow();
  });
});

describe("path mathematics", () => {
  it("returns exact endpoints with and without elevation", () => {
    const a = { x: 1, y: 0, z: 0 };
    const b = { x: 0, y: 0, z: 1 };
    const start = evaluatePath(a, b, 0, 0.05);
    const end = evaluatePath(a, b, 1, 0.05);
    expect(start.x).toBeCloseTo(1, 5);
    expect(end.z).toBeCloseTo(1, 5);
    const mid = evaluatePath(a, b, 0.5, 0.1);
    expect(Math.hypot(mid.x, mid.y, mid.z)).toBeCloseTo(1.1, 5);
  });

  it("handles duplicate and antipodal endpoints without non-finite output", () => {
    const a = { x: 1, y: 0, z: 0 };
    for (const b of [a, { x: -1, y: 0, z: 0 }]) {
      for (const t of [0, 0.5, 1]) {
        const point = evaluatePath(a, b, t, 0.05);
        expect(Number.isFinite(point.x + point.y + point.z)).toBe(true);
      }
    }
  });

  it("produces bounded deterministic motion", () => {
    const base = { x: 1, y: 0, z: 0 };
    const motion = { phase: 0.5, amplitude: 0.02, frequency: 0.4 };
    expect(evaluateMotion(base, motion, 2)).toEqual(evaluateMotion(base, motion, 2));
    const result = evaluateMotion(base, motion, 7);
    expect(Math.hypot(result.x, result.y, result.z)).toBeCloseTo(1, 5);
  });
});

describe("network generation", () => {
  it("generates deterministic nodes with valid categories", () => {
    const first = generateNodes(land, DEFAULT_RENDER_CONFIG);
    const second = generateNodes(land, DEFAULT_RENDER_CONFIG);
    expect(first).toEqual(second);
    expect(first).toHaveLength(
      DEFAULT_RENDER_CONFIG.nodeCount + DEFAULT_RENDER_CONFIG.decorativeNodeCount,
    );
    expect(first.some((node) => node.category === "geographic")).toBe(true);
    expect(first.some((node) => node.category === "decorative")).toBe(true);
    for (const node of first)
      expect(Number.isFinite(node.base.x + node.base.y + node.base.z)).toBe(true);
  });

  it("generates bounded, deduplicated topology with polygonal structures", () => {
    const nodes = generateNodes(land, DEFAULT_RENDER_CONFIG);
    const connections = generateTopology(nodes, DEFAULT_RENDER_CONFIG);
    expect(connections.length).toBeLessThanOrEqual(DEFAULT_RENDER_CONFIG.maxConnections);
    const seen = new Set<string>();
    for (const connection of connections) {
      expect(connection.source).not.toBe(connection.target);
      expect(nodes[connection.source]).toBeDefined();
      expect(nodes[connection.target]).toBeDefined();
      const key = `${Math.min(connection.source, connection.target)}:${Math.max(connection.source, connection.target)}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
    expect(connections.some((connection) => connection.kind === "polygon")).toBe(true);
  });
});

describe("resource manager", () => {
  it("disposes tracked resources once", () => {
    const resources = new ResourceManager();
    let disposed = 0;
    const resource = {
      dispose: () => {
        disposed += 1;
      },
    };
    resources.track(resource);
    expect(resources.size).toBe(1);
    resources.dispose();
    resources.dispose();
    expect(disposed).toBe(1);
  });
});
