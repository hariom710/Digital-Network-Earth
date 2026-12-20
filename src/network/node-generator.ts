import type { RenderConfig } from "../config/visual.ts";
import { createSeededRandom } from "../geography/seeded-random.ts";
import { generateCandidates } from "../geography/spherical-sampling.ts";
import type { CartesianVector } from "../geography/types.ts";
import type { MotionParameters, NetworkNode } from "./types.ts";

export function hexToRgb(hex: string): readonly [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function vectorAt(values: Float32Array, index: number): CartesianVector {
  const offset = index * 3;
  const x = values[offset];
  const y = values[offset + 1];
  const z = values[offset + 2];
  if (x === undefined || y === undefined || z === undefined)
    throw new RangeError("invalid particle index");
  return { x, y, z };
}

function dot(a: CartesianVector, b: CartesianVector): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function generateNodes(landPositions: Float32Array, config: RenderConfig): NetworkNode[] {
  const particleCount = landPositions.length / 3;
  if (particleCount < config.nodeCount)
    throw new RangeError("land asset has fewer particles than nodeCount");
  const random = createSeededRandom(config.seed ^ 0x5f3a91);
  const colors = [
    hexToRgb(config.palette.cyan),
    hexToRgb(config.palette.blue),
    hexToRgb(config.palette.violet),
    hexToRgb(config.palette.magenta),
    hexToRgb(config.palette.highlight),
  ];
  const nodes: NetworkNode[] = [];
  const stride = particleCount / config.nodeCount;
  const offset = Math.floor(random() * stride);

  for (let index = 0; index < config.nodeCount; index += 1) {
    const sourceIndex = (offset + Math.floor(index * stride)) % particleCount;
    const base = vectorAt(landPositions, sourceIndex);
    const motion: MotionParameters = { phase: random() * Math.PI * 2, amplitude: 0, frequency: 0 };
    nodes.push({
      id: nodes.length,
      category: "geographic",
      base,
      altitude: 0.006,
      color: colors[index % (colors.length - 1)] as readonly [number, number, number],
      size: 6.5 + random() * 3.0,
      intensity: 0.85 + random() * 0.15,
      pulsePhase: random() * Math.PI * 2,
      pulseFrequency: 0.8 + random() * 1.4,
      motion,
    });
  }

  const decorative = generateCandidates(
    Math.max(64, config.decorativeNodeCount * 3),
    config.seed ^ 0x7ab32c,
  );
  let accepted = 0;
  for (const candidate of decorative) {
    if (accepted >= config.decorativeNodeCount) break;
    if (nodes.some((node) => dot(node.base, candidate) > 0.995)) continue;
    const motion: MotionParameters = {
      phase: random() * Math.PI * 2,
      amplitude: 0.006 + random() * 0.012,
      frequency: 0.25 + random() * 0.45,
    };
    nodes.push({
      id: nodes.length,
      category: "decorative",
      base: candidate,
      altitude: 0.012,
      color: colors[2 + (accepted % 3)] as readonly [number, number, number],
      size: 5.5 + random() * 2.5,
      intensity: 0.8 + random() * 0.2,
      pulsePhase: random() * Math.PI * 2,
      pulseFrequency: 0.9 + random() * 1.6,
      motion,
    });
    accepted += 1;
  }
  return nodes;
}
