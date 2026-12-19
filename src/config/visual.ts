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

export interface RenderConfig {
  readonly radius: number;
  readonly oceanRadius: number;
  readonly particleSize: number;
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
}

export const DEFAULT_RENDER_CONFIG: RenderConfig = {
  radius: 1,
  oceanRadius: 0.996,
  particleSize: 2.6,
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

export function resolveRenderConfig(partial: Partial<RenderConfig> = {}): RenderConfig {
  const config: RenderConfig = { ...DEFAULT_RENDER_CONFIG, ...partial };
  finite(config.radius, "radius", 0.1, 10);
  finite(config.oceanRadius, "oceanRadius", 0.01, config.radius);
  finite(config.particleSize, "particleSize", 0.1, 20);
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
  for (const value of Object.values(config.palette)) {
    if (!/^#[0-9a-fA-F]{6}$/.test(value)) throw new TypeError("palette values must be #RRGGBB");
  }
  return config;
}
