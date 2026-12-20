import type { ColorPalette } from "./visual.ts";

export type PresetName =
  "reference-network" | "cyber-cyan" | "violet" | "emerald" | "monochrome" | "custom";
export type QualityName = "low" | "balanced" | "high" | "ultra" | "custom";

export const COLOR_PRESETS: Record<Exclude<PresetName, "custom">, ColorPalette> = {
  "reference-network": {
    cyan: "#22D3EE",
    blue: "#3B82F6",
    violet: "#8B5CF6",
    magenta: "#EC4899",
    highlight: "#F5D0FE",
    ocean: "#070A13",
  },
  "cyber-cyan": {
    cyan: "#22D3EE",
    blue: "#38BDF8",
    violet: "#0EA5E9",
    magenta: "#67E8F9",
    highlight: "#F0FDFF",
    ocean: "#040B12",
  },
  violet: {
    cyan: "#A78BFA",
    blue: "#8B5CF6",
    violet: "#7C3AED",
    magenta: "#C084FC",
    highlight: "#F5D0FE",
    ocean: "#0A0616",
  },
  emerald: {
    cyan: "#34D399",
    blue: "#10B981",
    violet: "#059669",
    magenta: "#6EE7B7",
    highlight: "#D1FAE5",
    ocean: "#04120D",
  },
  monochrome: {
    cyan: "#E2E8F0",
    blue: "#CBD5E1",
    violet: "#94A3B8",
    magenta: "#F8FAFC",
    highlight: "#FFFFFF",
    ocean: "#05070B",
  },
};

export const QUALITY_PRESETS: Record<
  Exclude<QualityName, "custom">,
  {
    readonly particleDensity: number;
    readonly nodeCount: number;
    readonly decorativeNodeCount: number;
    readonly maxConnections: number;
    readonly connectionSamples: number;
    readonly transmissionPerConnection: number;
    readonly trailLength: number;
    readonly particleSize: number;
    readonly maxDpr: number;
  }
> = {
  low: {
    particleDensity: 0.5,
    nodeCount: 80,
    decorativeNodeCount: 20,
    maxConnections: 240,
    connectionSamples: 8,
    transmissionPerConnection: 1,
    trailLength: 2,
    particleSize: 2.2,
    maxDpr: 1,
  },
  balanced: {
    particleDensity: 1,
    nodeCount: 200,
    decorativeNodeCount: 64,
    maxConnections: 1400,
    connectionSamples: 16,
    transmissionPerConnection: 3,
    trailLength: 5,
    particleSize: 2.6,
    maxDpr: 1.5,
  },
  high: {
    particleDensity: 1,
    nodeCount: 280,
    decorativeNodeCount: 90,
    maxConnections: 2000,
    connectionSamples: 20,
    transmissionPerConnection: 4,
    trailLength: 7,
    particleSize: 2.3,
    maxDpr: 2,
  },
  ultra: {
    particleDensity: 1,
    nodeCount: 360,
    decorativeNodeCount: 110,
    maxConnections: 2800,
    connectionSamples: 24,
    transmissionPerConnection: 5,
    trailLength: 9,
    particleSize: 2,
    maxDpr: 2,
  },
};

export function isValidPreset(value: string): value is PresetName {
  return value === "custom" || Object.hasOwn(COLOR_PRESETS, value);
}

export function isValidQuality(value: string): value is QualityName {
  return value === "custom" || Object.hasOwn(QUALITY_PRESETS, value);
}
