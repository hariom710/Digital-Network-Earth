import * as THREE from "three";
import { describe, expect, it } from "vitest";

import { resolveBackgroundConfig, resolveDigitalEarthConfig } from "../../src/config/public.ts";
import { createGlobeEngine } from "../../src/core/globe-engine.ts";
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

function starPoints(group: THREE.Group): THREE.Points {
  const layer = group.getObjectByName("star-field-group");
  expect(layer).toBeDefined();
  const points = layer?.getObjectByName("star-field");
  expect(points).toBeInstanceOf(THREE.Points);
  return points as THREE.Points;
}

function starUniform(points: THREE.Points, name: string): { value: number } {
  const material = points.material as THREE.ShaderMaterial;
  const uniform = material.uniforms[name] as { value: number } | undefined;
  expect(uniform).toBeDefined();
  return uniform as { value: number };
}

describe("background configuration", () => {
  it("resolves documented defaults", () => {
    const config = resolveBackgroundConfig();
    expect(config.enabled).toBe(false);
    expect(config.mode).toBe("transparent");
    expect(config.starDensity).toBe(0.5);
    expect(config.movementSpeed).toBe(0.1);
    expect(config.starColors).toEqual(["#E2E8F0", "#22D3EE", "#8B5CF6"]);
    expect(config.galaxyGlow).toBe(false);
    expect(config.reducedMotion).toBe(false);
  });

  it("merges partial configuration without mutating input", () => {
    const input = { enabled: true, starDensity: 0.8, mode: "builtin" as const };
    const config = resolveBackgroundConfig(input);
    expect(config.enabled).toBe(true);
    expect(config.starDensity).toBe(0.8);
    expect(config.mode).toBe("builtin");
    expect(config.movementSpeed).toBe(0.1);
    expect(input.starDensity).toBe(0.8);
  });

  it("rejects invalid density, speed, mode, colors and flags", () => {
    expect(() => resolveBackgroundConfig({ starDensity: Number.NaN })).toThrow();
    expect(() => resolveBackgroundConfig({ starDensity: -0.1 })).toThrow();
    expect(() => resolveBackgroundConfig({ starDensity: 1.1 })).toThrow();
    expect(() => resolveBackgroundConfig({ movementSpeed: Number.POSITIVE_INFINITY })).toThrow();
    expect(() => resolveBackgroundConfig({ movementSpeed: 6 })).toThrow();
    expect(() => resolveBackgroundConfig({ mode: "invalid" as "builtin" })).toThrow();
    expect(() => resolveBackgroundConfig({ starColors: ["red"] })).toThrow();
    expect(() => resolveBackgroundConfig({ starColors: [] })).toThrow();
    expect(() => resolveBackgroundConfig({ enabled: 1 as unknown as boolean })).toThrow();
    expect(() => resolveBackgroundConfig({ galaxyGlow: "yes" as unknown as boolean })).toThrow();
  });

  it("is validated through the public configuration resolver", () => {
    const resolved = resolveDigitalEarthConfig({
      background: { enabled: true, starDensity: 0.25, galaxyGlow: true },
      rotation: { reducedMotion: true },
    });
    expect(resolved.background.enabled).toBe(true);
    expect(resolved.background.starDensity).toBe(0.25);
    expect(resolved.background.galaxyGlow).toBe(true);
    expect(resolved.background.reducedMotion).toBe(true);
    expect(() => resolveDigitalEarthConfig({ background: { starColors: ["#00ZZZZ"] } })).toThrow();
  });
});

describe("star-field lifecycle", () => {
  it("honours enable/disable and mode", () => {
    const enabled = createGlobeEngine({
      landPositions: land,
      background: { enabled: true, mode: "transparent" },
    });
    expect(starPoints(enabled.group).visible).toBe(true);
    const disabled = createGlobeEngine({ landPositions: land });
    expect(starPoints(disabled.group).visible).toBe(false);
    const consumer = createGlobeEngine({
      landPositions: land,
      background: { enabled: true, mode: "consumer" },
    });
    expect(starPoints(consumer.group).visible).toBe(false);
    enabled.dispose();
    disabled.dispose();
    consumer.dispose();
  });

  it("scales star count with density and tracks owned resources", () => {
    const low = createGlobeEngine({
      landPositions: land,
      background: { enabled: true, starDensity: 0.1 },
    });
    const high = createGlobeEngine({
      landPositions: land,
      background: { enabled: true, starDensity: 1 },
    });
    const lowCount = starPoints(low.group).geometry.getAttribute("position").count;
    const highCount = starPoints(high.group).geometry.getAttribute("position").count;
    expect(highCount).toBeGreaterThan(lowCount);
    expect(low.stats.ownedResources).toBeGreaterThan(0);
    expect(high.stats.ownedResources).toBeGreaterThan(0);
    low.dispose();
    high.dispose();
  });

  it("builds multiple depth layers with parallax attributes", () => {
    const engine = createGlobeEngine({
      landPositions: land,
      background: { enabled: true, starDensity: 0.5 },
    });
    const geometry = starPoints(engine.group).geometry;
    const depths = geometry.getAttribute("aDepth");
    expect(depths).toBeDefined();
    const values = new Set<number>();
    for (let index = 0; index < depths.count; index += 1) {
      values.add(depths.getY(index));
      if (values.size >= 3) break;
    }
    expect(values.size).toBeGreaterThanOrEqual(2);
    engine.dispose();
  });

  it("updates shader uniforms independently of Earth rotation", () => {
    const engine = createGlobeEngine({
      landPositions: land,
      config: { rotation: { enabled: false } },
      background: { enabled: true, movementSpeed: 0.5 },
    });
    const points = starPoints(engine.group);
    engine.update(0, 1);
    const initialTime = starUniform(points, "uTime").value;
    expect(initialTime).toBe(0);
    engine.update(4, 1);
    expect(starUniform(points, "uTime").value).toBe(4);
    expect(starUniform(points, "uMovementSpeed").value).toBe(0.5);

    // Counter-rotation keeps the background world orientation independent.
    engine.update(5, 1);
    const layer = engine.group.getObjectByName("star-field-group");
    expect(layer).toBeDefined();
    expect(layer?.quaternion.x).toBeCloseTo(0, 6);
    engine.dispose();
  });

  it("freezes background animation under reduced motion", () => {
    const engine = createGlobeEngine({
      landPositions: land,
      background: { enabled: true },
      config: { rotation: { reducedMotion: true } },
    });
    const points = starPoints(engine.group);
    engine.update(3, 1);
    expect(starUniform(points, "uTime").value).toBe(0);
    engine.setReducedMotion(false);
    engine.update(4, 1);
    expect(starUniform(points, "uTime").value).toBe(4);
    engine.dispose();
  });

  it("keeps instances independent and disposal idempotent", () => {
    const first = createGlobeEngine({
      landPositions: land,
      background: { enabled: true, starDensity: 0.2, starColors: ["#22D3EE"] },
    });
    const second = createGlobeEngine({
      landPositions: land,
      background: { enabled: true, starDensity: 0.9, starColors: ["#EC4899"] },
    });
    const firstPoints = starPoints(first.group);
    const secondPoints = starPoints(second.group);
    expect(starUniform(firstPoints, "uStarDensity").value).toBe(0.2);
    expect(starUniform(secondPoints, "uStarDensity").value).toBe(0.9);
    const firstColor = (firstPoints.geometry.getAttribute("color") as THREE.BufferAttribute).getX(
      0,
    );
    const secondColor = (secondPoints.geometry.getAttribute("color") as THREE.BufferAttribute).getX(
      0,
    );
    expect(firstColor).not.toBeCloseTo(secondColor, 6);
    first.dispose();
    first.dispose();
    expect(secondPoints.visible).toBe(true);
    second.dispose();
  });
});
