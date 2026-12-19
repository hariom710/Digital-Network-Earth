import type { RenderConfig } from "../config/visual.ts";
import { geoToCartesian, validateGeoCoordinate } from "../geography/coordinates.ts";
import { hexToRgb } from "./node-generator.ts";
import type {
  CustomConnectionInput,
  CustomNodeInput,
  NetworkConnection,
  NetworkNode,
} from "./types.ts";

const MAX_CUSTOM_NODES = 500;
const MAX_CUSTOM_CONNECTIONS = 2000;

function finite(value: number, name: string, min: number, max: number): number {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  if (value < min || value > max) throw new RangeError(`${name} must be in [${min}, ${max}]`);
  return value;
}

export interface CustomNodeSet {
  readonly nodes: readonly NetworkNode[];
  readonly idMap: ReadonlyMap<string, number>;
}

export function buildCustomNodes(
  inputs: readonly CustomNodeInput[],
  startId: number,
  config: RenderConfig,
): CustomNodeSet {
  if (inputs.length > MAX_CUSTOM_NODES)
    throw new RangeError(`customNodes exceeds ${MAX_CUSTOM_NODES}`);
  const ids = new Set<string>();
  const idMap = new Map<string, number>();
  const nodes: NetworkNode[] = [];
  inputs.forEach((input, index) => {
    if (!input.id || ids.has(input.id))
      throw new RangeError(`duplicate or empty custom node id: ${input.id}`);
    ids.add(input.id);
    const coordinate = validateGeoCoordinate(input.latitude, input.longitude);
    const base = geoToCartesian(
      coordinate.latitude,
      coordinate.longitude,
      1,
      input.altitude ?? 0.01,
    );
    const numericId = startId + index;
    idMap.set(input.id, numericId);
    nodes.push({
      id: numericId,
      category: "geographic",
      base,
      altitude: finite(input.altitude ?? 0.01, `${input.id}.altitude`, -0.1, 0.2),
      color: hexToRgb(input.color ?? config.palette.cyan),
      size: finite(input.size ?? 6, `${input.id}.size`, 1, 30),
      intensity: finite(input.intensity ?? 1, `${input.id}.intensity`, 0, 1),
      pulsePhase: (index * 0.618) % (Math.PI * 2),
      pulseFrequency: finite(input.pulseFrequency ?? 1.2, `${input.id}.pulseFrequency`, 0, 10),
      motion: {
        phase: (index * 0.371) % (Math.PI * 2),
        amplitude: input.movement
          ? finite(input.movement.amplitude, "movement.amplitude", 0, 0.05)
          : 0,
        frequency: input.movement
          ? finite(input.movement.frequency, "movement.frequency", 0, 5)
          : 0,
      },
    });
  });
  return { nodes, idMap };
}

export function buildCustomConnections(
  inputs: readonly CustomConnectionInput[],
  idMap: ReadonlyMap<string, number>,
  startId: number,
  config: RenderConfig,
): readonly NetworkConnection[] {
  if (inputs.length > MAX_CUSTOM_CONNECTIONS) {
    throw new RangeError(`customConnections exceeds ${MAX_CUSTOM_CONNECTIONS}`);
  }
  const ids = new Set<string>();
  const edges = new Set<string>();
  return inputs.map((input, index) => {
    if (!input.id || ids.has(input.id))
      throw new RangeError(`duplicate or empty connection id: ${input.id}`);
    ids.add(input.id);
    const source = idMap.get(input.source);
    const target = idMap.get(input.target);
    if (source === undefined || target === undefined) {
      throw new RangeError(`connection ${input.id} references an unknown custom node`);
    }
    if (source === target) throw new RangeError(`connection ${input.id} is a self-connection`);
    const edgeKey = `${Math.min(source, target)}:${Math.max(source, target)}`;
    if (edges.has(edgeKey))
      throw new RangeError(`connection ${input.id} duplicates an existing edge`);
    edges.add(edgeKey);
    return {
      id: startId + index,
      source,
      target,
      kind: "arc" as const,
      elevation: finite(input.elevation ?? 0.06, `${input.id}.elevation`, 0, 0.5),
      thickness: finite(
        input.thickness ?? config.connectionThickness,
        `${input.id}.thickness`,
        0.0001,
        0.05,
      ),
      color: hexToRgb(input.color ?? config.palette.highlight),
      intensity: finite(input.intensity ?? 1, `${input.id}.intensity`, 0, 1),
      phase: (index * 0.91) % (Math.PI * 2),
    };
  });
}
