import type { RenderConfig } from "../config/visual.ts";
import { hexToRgb } from "./node-generator.ts";
import type { NetworkConnection, NetworkNode } from "./types.ts";

function dot(a: NetworkNode, b: NetworkNode): number {
  return a.base.x * b.base.x + a.base.y * b.base.y + a.base.z * b.base.z;
}

function key(a: number, b: number): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

export function generateTopology(
  nodes: readonly NetworkNode[],
  config: RenderConfig,
): NetworkConnection[] {
  if (nodes.length < 4) throw new RangeError("topology requires at least four nodes");
  const connections: NetworkConnection[] = [];
  const used = new Set<string>();
  const degree = new Map<number, number>();

  const addEdge = (
    source: number,
    target: number,
    kind: NetworkConnection["kind"],
    elevation: number,
  ): void => {
    if (source === target || connections.length >= config.maxConnections) return;
    const id = key(source, target);
    if (used.has(id)) return;
    const a = degree.get(source) ?? 0;
    const b = degree.get(target) ?? 0;
    if (a >= config.maxDegree || b >= config.maxDegree) return;
    used.add(id);
    degree.set(source, a + 1);
    degree.set(target, b + 1);
    const sourceNode = nodes[source];
    const warmSide = (sourceNode?.base.x ?? 0) > 0.05;
    const color =
      kind === "polygon" || warmSide
        ? hexToRgb(config.palette.magenta)
        : hexToRgb(config.palette.cyan);
    connections.push({
      id: connections.length,
      source,
      target,
      kind,
      elevation: kind === "surface" ? 0 : elevation,
      thickness: config.connectionThickness,
      phase: (((source * 17 + target * 31) % 100) / 100) * Math.PI * 2,
      color,
    });
  };

  // Polygonal long-distance structures are generated first so their edges are bounded
  // but not starved by the local degree budget.
  const polygonCount = Math.min(12, Math.max(6, Math.floor(nodes.length / 16)));
  const polygonNodes = [...nodes]
    .sort((a, b) => a.base.y - b.base.y || a.base.x - b.base.x)
    .filter((_, index) => index % Math.max(1, Math.floor(nodes.length / polygonCount)) === 0)
    .slice(0, polygonCount);
  for (let index = 0; index < polygonNodes.length; index += 1) {
    const current = polygonNodes[index];
    const next = polygonNodes[(index + 1) % polygonNodes.length];
    const skip = polygonNodes[(index + 2) % polygonNodes.length];
    if (current && next) addEdge(current.id, next.id, "polygon", 0.14);
    if (current && skip && index % 2 === 0) addEdge(current.id, skip.id, "polygon", 0.17);
  }

  // Bounded local graph: nearest neighbours by angular similarity. Every adjacent
  // neighbour pair is linked so the surface forms interlocking triangles rather
  // than isolated arcs. Elevated arcs remain visible across the globe disk.
  for (const node of nodes) {
    const neighbours = nodes
      .filter((other) => other.id !== node.id)
      .map((other) => ({ id: other.id, similarity: dot(node, other) }))
      .sort((a, b) => b.similarity - a.similarity || a.id - b.id)
      .slice(0, config.maxDegree);
    for (let index = 0; index < neighbours.length - 1; index += 1) {
      const first = neighbours[index];
      const second = neighbours[index + 1];
      if (first && second) addEdge(node.id, first.id, "arc", 0.055);
      if (first && second) addEdge(first.id, second.id, "arc", 0.085);
    }
  }

  return connections;
}
