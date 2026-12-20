import * as THREE from "three";
import { RotationController } from "../animation/rotation-controller.ts";
import { resolveRenderConfig, type RenderConfigPatch } from "../config/visual.ts";
import {
  resolveBackgroundConfig,
  type BackgroundConfig,
  type ResolvedBackgroundConfig,
} from "../config/public.ts";
import { PointerInteraction } from "../interaction/pointer-interaction.ts";
import { generateNodes } from "../network/node-generator.ts";
import { generateTopology } from "../network/topology-generator.ts";
import { buildCustomConnections, buildCustomNodes } from "../network/custom-data.ts";
import type { CustomConnectionInput, CustomNodeInput } from "../network/types.ts";
import { createAtmosphereLayer } from "../rendering/atmosphere/atmosphere.ts";
import { createOceanLayer } from "../rendering/ocean/ocean.ts";
import { createContinentLayer } from "../rendering/continents/continent-particles.ts";
import { createNodeLayer } from "../rendering/nodes/node-renderer.ts";
import { createConnectionLayer } from "../rendering/connections/connection-renderer.ts";
import { createTransmissionLayer } from "../rendering/transmission/transmission-renderer.ts";
import { createStarFieldLayer } from "../rendering/star-field/star-field.ts";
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
  readonly rotation: RotationController;
  update(elapsedSeconds: number, pixelRatio?: number): void;
  updateConfig(partial: RenderConfigPatch): void;
  setLayerVisible(layer: LayerName, visible: boolean): void;
  attachInteraction(element: HTMLElement): void;
  setReducedMotion(reduced: boolean): void;
  dispose(): void;
}

export type LayerName =
  "ocean" | "continents" | "nodes" | "connections" | "transmission" | "atmosphere";

export interface GlobeEngineOptions {
  readonly landPositions: Float32Array;
  readonly config?: RenderConfigPatch;
  readonly background?: Partial<BackgroundConfig>;
  readonly customNodes?: readonly CustomNodeInput[];
  readonly customConnections?: readonly CustomConnectionInput[];
}

export function createGlobeEngine(options: GlobeEngineOptions): GlobeEngine {
  let config = resolveRenderConfig(options.config);
  const background: ResolvedBackgroundConfig = resolveBackgroundConfig(
    options.background,
    config.rotation.reducedMotion,
  );
  const resources = new ResourceManager();
  const group = new THREE.Group();
  group.name = "digital-network-earth";

  const ocean = createOceanLayer(config, resources);
  const continents = createContinentLayer(options.landPositions, config, resources);
  const generatedNodes = generateNodes(options.landPositions, config);
  const customNodes = buildCustomNodes(options.customNodes ?? [], generatedNodes.length, config);
  const nodesData = [...generatedNodes, ...customNodes.nodes];
  const generatedConnections = generateTopology(nodesData, config);
  const connectionsData = [
    ...generatedConnections,
    ...buildCustomConnections(
      options.customConnections ?? [],
      customNodes.idMap,
      generatedConnections.length,
      config,
    ),
  ];
  const nodes = createNodeLayer(nodesData, config, resources);
  const connections = createConnectionLayer(nodesData, connectionsData, config, resources);
  const transmission = createTransmissionLayer(nodesData, connectionsData, config, resources);
  const atmosphere = createAtmosphereLayer(config, resources);
  const starField = createStarFieldLayer(background, resources);
  const rotation = new RotationController(config.rotation, config.rotation.reducedMotion);

  group.add(
    ocean.mesh,
    continents.points,
    connections.mesh,
    nodes.points,
    transmission.points,
    atmosphere.mesh,
    starField.group,
  );

  const layers: Record<LayerName | "starField", THREE.Object3D> = {
    ocean: ocean.mesh,
    continents: continents.points,
    nodes: nodes.points,
    connections: connections.mesh,
    transmission: transmission.points,
    atmosphere: atmosphere.mesh,
    starField: starField.group,
  };
  let disposed = false;
  let lastElapsed = 0;

  return {
    group,
    rotation,
    stats: {
      particleCount: continents.count,
      nodeCount: nodes.count,
      connectionCount: connections.count,
      transmissionPointCount: transmission.count,
      ownedResources: resources.size,
    },
    update(elapsedSeconds: number, pixelRatio = 1): void {
      if (disposed || !Number.isFinite(elapsedSeconds)) return;
      const delta = Math.max(0, Math.min(elapsedSeconds - lastElapsed, 0.1));
      lastElapsed = elapsedSeconds;
      rotation.update(delta);
      group.quaternion.copy(rotation.quaternion);

      continents.uniforms.uTime.value = elapsedSeconds;
      continents.uniforms.uPixelRatio.value = pixelRatio;
      nodes.uniforms.uTime.value = elapsedSeconds;
      nodes.uniforms.uPixelRatio.value = pixelRatio;
      connections.uniforms.uTime.value = elapsedSeconds;
      transmission.uniforms.uTime.value = elapsedSeconds;
      transmission.uniforms.uPixelRatio.value = pixelRatio;
      starField.update(elapsedSeconds, pixelRatio, rotation.quaternion);
    },
    updateConfig(partial: RenderConfigPatch): void {
      if (disposed) return;
      config = resolveRenderConfig({ ...config, ...partial });
      atmosphere.uniforms.uColor.value.set(config.atmosphere.color);
      atmosphere.uniforms.uSecondaryColor.value.set(config.atmosphere.secondaryColor);
      atmosphere.uniforms.uIntensity.value = config.atmosphere.intensity;
      atmosphere.uniforms.uExponent.value = config.atmosphere.exponent;
      atmosphere.uniforms.uOpacity.value = config.atmosphere.opacity;
      atmosphere.uniforms.uInnerRim.value = config.atmosphere.innerRim;
      atmosphere.uniforms.uOuterGlow.value = config.atmosphere.outerGlow;
      atmosphere.mesh.visible = config.atmosphere.enabled;
      ocean.uniforms.uOceanColor.value.set(config.palette.ocean);
      ocean.uniforms.uRimColor.value.set(config.oceanShading.rimColor);
      ocean.uniforms.uRimStrength.value = config.oceanShading.rimStrength;
      ocean.uniforms.uIllumination.value = config.oceanShading.illumination;
      rotation.setSpeed(config.rotation.speed);
      rotation.setDirection(config.rotation.direction);
      rotation.setEnabled(config.rotation.enabled);
    },
    setLayerVisible(layer: LayerName | "starField", visible: boolean): void {
      const object = layers[layer];
      if (object) object.visible = visible;
    },
    attachInteraction(element: HTMLElement): void {
      if (disposed) return;
      resources.track(new PointerInteraction(element, rotation, config.interaction));
    },
    setReducedMotion(reduced: boolean): void {
      rotation.setReducedMotion(reduced);
      starField.setReducedMotion(reduced);
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      rotation.dispose();
      for (const object of Object.values(layers)) object.removeFromParent();
      ocean.dispose();
      atmosphere.dispose();
      starField.dispose();
      resources.dispose();
    },
  };
}
