export interface ColorPalette {
  readonly cyan: string;
  readonly blue: string;
  readonly violet: string;
  readonly magenta: string;
  readonly highlight: string;
  readonly ocean: string;
}

export const REFERENCE_NETWORK_PALETTE: ColorPalette = {
  cyan: "#22D3EE",
  blue: "#3B82F6",
  violet: "#8B5CF6",
  magenta: "#EC4899",
  highlight: "#F5D0FE",
  ocean: "#070A13",
};

export interface AtmosphereConfig {
  readonly enabled: boolean;
  readonly color: string;
  readonly secondaryColor: string;
  readonly radius: number;
  readonly intensity: number;
  readonly exponent: number;
  readonly opacity: number;
  readonly innerRim: number;
  readonly outerGlow: number;
}

export interface OceanShadingConfig {
  readonly rimColor: string;
  readonly rimStrength: number;
  readonly illumination: number;
}

export interface RotationConfig {
  readonly enabled: boolean;
  readonly speed: number;
  readonly direction: 1 | -1;
  readonly idleDelay: number;
  readonly resumeDuration: number;
  readonly damping: number;
  readonly maxAngularVelocity: number;
  readonly reducedMotion: boolean;
}

export interface InteractionConfig {
  readonly enabled: boolean;
  readonly dragSensitivity: number;
  readonly touchSensitivity: number;
  readonly invertVertical: boolean;
}

export interface RenderConfig {
  readonly radius: number;
  readonly oceanRadius: number;
  readonly particleSize: number;
  readonly particleDensity: number;
  readonly maxDpr: number;
  readonly nodeCount: number;
  readonly decorativeNodeCount: number;
  readonly maxDegree: number;
  readonly maxConnections: number;
  readonly connectionSamples: number;
  readonly connectionThickness: number;
  readonly transmissionPerConnection: number;
  readonly transmissionSpeed: number;
  readonly trailLength: number;
  readonly seed: number;
  readonly palette: ColorPalette;
  readonly atmosphere: AtmosphereConfig;
  readonly oceanShading: OceanShadingConfig;
  readonly rotation: RotationConfig;
  readonly interaction: InteractionConfig;
}

export interface RenderConfigPatch extends Partial<
  Omit<RenderConfig, "palette" | "atmosphere" | "oceanShading" | "rotation" | "interaction">
> {
  readonly palette?: Partial<ColorPalette>;
  readonly atmosphere?: Partial<AtmosphereConfig>;
  readonly oceanShading?: Partial<OceanShadingConfig>;
  readonly rotation?: Partial<RotationConfig>;
  readonly interaction?: Partial<InteractionConfig>;
  readonly background?: Partial<BackgroundConfig>;
}

export const DEFAULT_ATMOSPHERE: AtmosphereConfig = {
  enabled: true,
  color: "#3B82F6",
  secondaryColor: "#22D3EE",
  radius: 1.028,
  intensity: 0.42,
  exponent: 2.4,
  opacity: 0.55,
  innerRim: 0.35,
  outerGlow: 0.7,
};

export const DEFAULT_OCEAN_SHADING: OceanShadingConfig = {
  rimColor: "#163458",
  rimStrength: 0.28,
  illumination: 0.35,
};

export const DEFAULT_ROTATION: RotationConfig = {
  enabled: true,
  speed: 0.075,
  direction: 1,
  idleDelay: 1.1,
  resumeDuration: 1.4,
  damping: 4.2,
  maxAngularVelocity: 3.2,
  reducedMotion: false,
};

export const DEFAULT_INTERACTION: InteractionConfig = {
  enabled: true,
  dragSensitivity: 0.0042,
  touchSensitivity: 0.0034,
  invertVertical: false,
};

export const DEFAULT_RENDER_CONFIG: RenderConfig = {
  radius: 1,
  oceanRadius: 0.996,
  particleSize: 2.6,
  particleDensity: 1,
  maxDpr: 2,
  nodeCount: 130,
  decorativeNodeCount: 48,
  maxDegree: 5,
  maxConnections: 620,
  connectionSamples: 12,
  connectionThickness: 0.0022,
  transmissionPerConnection: 2,
  transmissionSpeed: 0.16,
  trailLength: 4,
  seed: 7102026,
  palette: REFERENCE_NETWORK_PALETTE,
  atmosphere: DEFAULT_ATMOSPHERE,
  oceanShading: DEFAULT_OCEAN_SHADING,
  rotation: DEFAULT_ROTATION,
  interaction: DEFAULT_INTERACTION,
};

function finite(value: number, name: string, min: number, max: number): number {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  if (value < min || value > max) throw new RangeError(`${name} must be in [${min}, ${max}]`);
  return value;
}

function integer(value: number, name: string, min: number, max: number): number {
  if (!Number.isInteger(value)) throw new TypeError(`${name} must be an integer`);
  return finite(value, name, min, max);
}

function color(value: string, name: string): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(value)) throw new TypeError(`${name} must be #RRGGBB`);
  return value;
}

export function resolveRenderConfig(partial: RenderConfigPatch = {}): RenderConfig {
  const config: RenderConfig = {
    ...DEFAULT_RENDER_CONFIG,
    ...partial,
    palette: { ...DEFAULT_RENDER_CONFIG.palette, ...partial.palette },
    atmosphere: { ...DEFAULT_ATMOSPHERE, ...partial.atmosphere },
    oceanShading: { ...DEFAULT_OCEAN_SHADING, ...partial.oceanShading },
    rotation: { ...DEFAULT_ROTATION, ...partial.rotation },
    interaction: { ...DEFAULT_INTERACTION, ...partial.interaction },
  };
  finite(config.radius, "radius", 0.1, 10);
  finite(config.oceanRadius, "oceanRadius", 0.01, config.radius);
  finite(config.particleSize, "particleSize", 0.1, 20);
  finite(config.particleDensity, "particleDensity", 0.05, 1);
  finite(config.maxDpr, "maxDpr", 0.5, 4);
  integer(config.nodeCount, "nodeCount", 1, 2000);
  integer(config.decorativeNodeCount, "decorativeNodeCount", 0, 500);
  integer(config.maxDegree, "maxDegree", 1, 12);
  integer(config.maxConnections, "maxConnections", 1, 20000);
  integer(config.connectionSamples, "connectionSamples", 4, 64);
  finite(config.connectionThickness, "connectionThickness", 0.0001, 0.05);
  integer(config.transmissionPerConnection, "transmissionPerConnection", 0, 8);
  finite(config.transmissionSpeed, "transmissionSpeed", 0, 5);
  integer(config.trailLength, "trailLength", 0, 12);
  integer(config.seed, "seed", 0, 4294967295);
  for (const [key, value] of Object.entries(config.palette)) color(value, `palette.${key}`);
  finite(config.atmosphere.radius, "atmosphere.radius", config.radius + 0.01, config.radius * 2);
  finite(config.atmosphere.intensity, "atmosphere.intensity", 0, 4);
  finite(config.atmosphere.exponent, "atmosphere.exponent", 0.5, 8);
  finite(config.atmosphere.opacity, "atmosphere.opacity", 0, 1);
  finite(config.atmosphere.innerRim, "atmosphere.innerRim", 0, 2);
  finite(config.atmosphere.outerGlow, "atmosphere.outerGlow", 0, 2);
  color(config.atmosphere.color, "atmosphere.color");
  color(config.atmosphere.secondaryColor, "atmosphere.secondaryColor");
  finite(config.oceanShading.rimStrength, "oceanShading.rimStrength", 0, 1);
  finite(config.oceanShading.illumination, "oceanShading.illumination", 0, 1);
  color(config.oceanShading.rimColor, "oceanShading.rimColor");
  finite(config.rotation.speed, "rotation.speed", 0, 3);
  if (config.rotation.direction !== 1 && config.rotation.direction !== -1) {
    throw new RangeError("rotation.direction must be 1 or -1");
  }
  finite(config.rotation.idleDelay, "rotation.idleDelay", 0, 30);
  finite(config.rotation.resumeDuration, "rotation.resumeDuration", 0.01, 20);
  finite(config.rotation.damping, "rotation.damping", 0, 30);
  finite(config.rotation.maxAngularVelocity, "rotation.maxAngularVelocity", 0.01, 20);
  finite(config.interaction.dragSensitivity, "interaction.dragSensitivity", 0.0001, 0.05);
  finite(config.interaction.touchSensitivity, "interaction.touchSensitivity", 0.0001, 0.05);
  return config;
}
