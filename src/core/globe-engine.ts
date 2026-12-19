import * as THREE from "three";
import { resolveRenderConfig, type RenderConfig } from "../config/visual.ts";
import { generateNodes } from "../network/node-generator.ts";
import { generateTopology } from "../network/topology-generator.ts";
import { createOceanLayer } from "../rendering/ocean/ocean.ts";
import { createContinentLayer } from "../rendering/continents/continent-particles.ts";
import { createNodeLayer } from "../rendering/nodes/node-renderer.ts";
import { createConnectionLayer } from "../rendering/connections/connection-renderer.ts";
import { createTransmissionLayer } from "../rendering/transmission/transmission-renderer.ts";
import { ResourceManager } from "./resource-manager.ts";

export interface GlobeStats {
  readonly particleCount: number;
  readonly nodeCount: number;
  readonly connectionCount: number;
  readonly transmissionPointCount: number;
  readonly ownedResources: number;
}

export interface GlobeEngine {
  readonly group: THREE.Group;
  readonly stats: GlobeStats;
  update(elapsedSeconds: number, pixelRatio?: number): void;
  setLayerVisible(layer: LayerName, visible: boolean): void;
  dispose(): void;
}

export type LayerName = "ocean" | "continents" | "nodes" | "connections" | "transmission";

export interface GlobeEngineOptions {
  readonly landPositions: Float32Array;
  readonly config?: Partial<RenderConfig>;
}

export function createGlobeEngine(options: GlobeEngineOptions): GlobeEngine {
  const config = resolveRenderConfig(options.config);
  const resources = new ResourceManager();
  const group = new THREE.Group();
  group.name = "digital-network-earth";

  const ocean = createOceanLayer(config.oceanRadius, config.palette.ocean, resources);
  const continents = createContinentLayer(options.landPositions, config, resources);
  const nodesData = generateNodes(options.landPositions, config);
  const connectionsData = generateTopology(nodesData, config);
  const nodes = createNodeLayer(nodesData, config, resources);
  const connections = createConnectionLayer(nodesData, connectionsData, config, resources);
  const transmission = createTransmissionLayer(nodesData, connectionsData, config, resources);

  group.add(ocean.mesh, continents.points, connections.mesh, nodes.points, transmission.points);

  const layers: Record<LayerName, THREE.Object3D> = {
    ocean: ocean.mesh,
    continents: continents.points,
    nodes: nodes.points,
    connections: connections.mesh,
    transmission: transmission.points,
  };
  let disposed = false;

  return {
    group,
    stats: {
      particleCount: continents.count,
      nodeCount: nodes.count,
      connectionCount: connections.count,
      transmissionPointCount: transmission.count,
      ownedResources: resources.size,
    },
    update(elapsedSeconds: number, pixelRatio = 1): void {
      if (disposed || !Number.isFinite(elapsedSeconds)) return;
      const time = elapsedSeconds;
      continents.uniforms.uTime.value = time;
      continents.uniforms.uPixelRatio.value = pixelRatio;
      nodes.uniforms.uTime.value = time;
      nodes.uniforms.uPixelRatio.value = pixelRatio;
      connections.uniforms.uTime.value = time;
      transmission.uniforms.uTime.value = time;
      transmission.uniforms.uPixelRatio.value = pixelRatio;
    },
    setLayerVisible(layer: LayerName, visible: boolean): void {
      const object = layers[layer];
      if (object) object.visible = visible;
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      for (const object of Object.values(layers)) object.removeFromParent();
      ocean.dispose();
      resources.dispose();
    },
  };
}
