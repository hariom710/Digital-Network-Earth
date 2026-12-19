import type { CustomConnectionInput, CustomNodeInput } from "../network/types.ts";
import {
  COLOR_PRESETS,
  isValidPreset,
  isValidQuality,
  QUALITY_PRESETS,
  type PresetName,
  type QualityName,
} from "./presets.ts";
import { resolveRenderConfig, type RenderConfig, type RenderConfigPatch } from "./visual.ts";

export type BackgroundMode = "transparent" | "builtin" | "consumer";

/** Configuration boundary only. Actual background rendering is Phase 06. */
export interface BackgroundConfig {
  readonly enabled: boolean;
  readonly mode: BackgroundMode;
  readonly starDensity: number;
  readonly movementSpeed: number;
  readonly starColors: readonly string[];
  readonly galaxyGlow: boolean;
}

export interface CameraConfig {
  readonly fov: number;
  readonly near: number;
  readonly far: number;
  readonly position: readonly [number, number, number];
  readonly minDistance: number;
  readonly maxDistance: number;
  readonly zoom: boolean;
}

export interface DigitalEarthConfig extends RenderConfigPatch {
  readonly preset?: PresetName;
  readonly quality?: QualityName;
  readonly landPositions?: Float32Array | undefined;
  readonly assetUrl?: string | undefined;
  readonly background?: Partial<BackgroundConfig>;
  readonly camera?: Partial<CameraConfig>;
  readonly customNodes?: readonly CustomNodeInput[];
  readonly customConnections?: readonly CustomConnectionInput[];
  readonly autoStart?: boolean;
}

export interface ResolvedDigitalEarthConfig {
  readonly render: RenderConfig;
  readonly preset: PresetName;
  readonly quality: QualityName;
  readonly background: BackgroundConfig;
  readonly camera: CameraConfig;
  readonly landPositions: Float32Array | undefined;
  readonly assetUrl: string | undefined;
  readonly customNodes: readonly CustomNodeInput[];
  readonly customConnections: readonly CustomConnectionInput[];
  readonly autoStart: boolean;
}

const DEFAULT_CAMERA: CameraConfig = {
  fov: 42,
  near: 0.1,
  far: 100,
  position: [0, 0.15, 3.15],
  minDistance: 1.6,
  maxDistance: 8,
  zoom: false,
};

const DEFAULT_BACKGROUND: BackgroundConfig = {
  enabled: false,
  mode: "transparent",
  starDensity: 0.5,
  movementSpeed: 0.1,
  starColors: ["#E2E8F0", "#22D3EE", "#8B5CF6"],
  galaxyGlow: false,
};

function finite(value: number, name: string, min: number, max: number): number {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  if (value < min || value > max) throw new RangeError(`${name} must be in [${min}, ${max}]`);
  return value;
}

export function resolveDigitalEarthConfig(
  config: DigitalEarthConfig = {},
): ResolvedDigitalEarthConfig {
  const preset = config.preset ?? "reference-network";
  if (!isValidPreset(preset)) throw new RangeError(`unknown preset: ${preset}`);
  const quality = config.quality ?? "balanced";
  if (!isValidQuality(quality)) throw new RangeError(`unknown quality: ${quality}`);

  const presetPalette = preset === "custom" ? undefined : COLOR_PRESETS[preset];
  const qualityValues = quality === "custom" ? undefined : QUALITY_PRESETS[quality];
  const patch: RenderConfigPatch = {
    ...config,
    palette: { ...(presetPalette ?? {}), ...(config.palette ?? {}) },
    ...(qualityValues
      ? {
          particleDensity: config.particleDensity ?? qualityValues.particleDensity,
          nodeCount: config.nodeCount ?? qualityValues.nodeCount,
          decorativeNodeCount: config.decorativeNodeCount ?? qualityValues.decorativeNodeCount,
          maxConnections: config.maxConnections ?? qualityValues.maxConnections,
          connectionSamples: config.connectionSamples ?? qualityValues.connectionSamples,
          transmissionPerConnection:
            config.transmissionPerConnection ?? qualityValues.transmissionPerConnection,
          trailLength: config.trailLength ?? qualityValues.trailLength,
          particleSize: config.particleSize ?? qualityValues.particleSize,
          maxDpr: config.maxDpr ?? qualityValues.maxDpr,
        }
      : {}),
  };
  const render = resolveRenderConfig(patch);
  const background: BackgroundConfig = { ...DEFAULT_BACKGROUND, ...config.background };
  finite(background.starDensity, "background.starDensity", 0, 1);
  finite(background.movementSpeed, "background.movementSpeed", 0, 5);
  if (!["transparent", "builtin", "consumer"].includes(background.mode)) {
    throw new RangeError("background.mode must be transparent, builtin or consumer");
  }
  for (const color of background.starColors) {
    if (!/^#[0-9a-fA-F]{6}$/.test(color))
      throw new TypeError("background.starColors must be #RRGGBB");
  }

  const camera: CameraConfig = { ...DEFAULT_CAMERA, ...config.camera };
  finite(camera.fov, "camera.fov", 10, 120);
  finite(camera.near, "camera.near", 0.001, 10);
  finite(camera.far, "camera.far", camera.near + 1, 1000);
  finite(camera.minDistance, "camera.minDistance", 0.5, 20);
  finite(camera.maxDistance, "camera.maxDistance", camera.minDistance + 0.1, 50);
  if (camera.position.length !== 3 || camera.position.some((value) => !Number.isFinite(value))) {
    throw new TypeError("camera.position must contain three finite numbers");
  }

  return {
    render,
    preset,
    quality,
    background,
    camera,
    landPositions: config.landPositions,
    assetUrl: config.assetUrl,
    customNodes: config.customNodes ?? [],
    customConnections: config.customConnections ?? [],
    autoStart: config.autoStart ?? true,
  };
}
