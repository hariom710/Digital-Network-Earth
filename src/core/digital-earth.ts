import type { Group } from "three";
import {
  createGlobeEngine,
  type GlobeEngine,
  type GlobeStats,
  type LayerName,
} from "./globe-engine.ts";
import {
  resolveDigitalEarthConfig,
  type DigitalEarthConfig,
  type ResolvedDigitalEarthConfig,
} from "../config/public.ts";
import { loadLandAsset } from "../geography/asset-loader.ts";
import type { CustomConnectionInput, CustomNodeInput } from "../network/types.ts";

export interface DigitalEarthInstance {
  readonly group: Group;
  readonly stats: GlobeStats;
  readonly config: ResolvedDigitalEarthConfig;
  updateFrame(elapsedSeconds: number, pixelRatio?: number): void;
  updateConfig(patch: DigitalEarthConfig): void;
  setCustomNodes(nodes: readonly CustomNodeInput[]): void;
  setCustomConnections(connections: readonly CustomConnectionInput[]): void;
  pause(): void;
  resume(): void;
  reset(): void;
  attachInteraction(element: HTMLElement): void;
  setLayerVisible(layer: LayerName, visible: boolean): void;
  setReducedMotion(reduced: boolean): void;
  getState(): {
    readonly rotation: string;
    readonly paused: boolean;
    readonly quaternion: { x: number; y: number; z: number; w: number };
  };
  dispose(): void;
}

/** Synchronous scene-only API. Requires landPositions or a prior asset load. */
export function createDigitalEarth(config: DigitalEarthConfig = {}): DigitalEarthInstance {
  const resolved = resolveDigitalEarthConfig(config);
  if (!resolved.landPositions) {
    throw new Error(
      "createDigitalEarth requires config.landPositions; use createDigitalEarthFromAsset for URL loading",
    );
  }
  return buildInstance(resolved);
}

/** Asynchronous convenience API for bundled/local asset URLs. */
export async function createDigitalEarthFromAsset(
  config: DigitalEarthConfig = {},
): Promise<DigitalEarthInstance> {
  const resolved = resolveDigitalEarthConfig(config);
  if (resolved.landPositions) return buildInstance(resolved);
  if (!resolved.assetUrl)
    throw new Error("either config.landPositions or config.assetUrl is required");
  const { positions } = await loadLandAsset(resolved.assetUrl);
  return buildInstance(resolved, positions);
}

function buildInstance(
  resolved: ResolvedDigitalEarthConfig,
  loaded?: Float32Array,
): DigitalEarthInstance {
  const landPositions = loaded ?? resolved.landPositions;
  if (!landPositions) throw new Error("geographic positions are unavailable");
  let engine: GlobeEngine = createGlobeEngine({
    landPositions,
    config: resolved.render,
    background: resolved.background,
    customNodes: resolved.customNodes,
    customConnections: resolved.customConnections,
  });
  let current = resolved;
  let disposed = false;
  let elapsed = 0;
  let pixelRatio = 1;
  let paused = false;

  const rebuild = (next: ResolvedDigitalEarthConfig): void => {
    const orientation = engine.rotation.quaternion.clone();
    engine.dispose();
    engine = createGlobeEngine({
      landPositions,
      config: next.render,
      background: next.background,
      customNodes: next.customNodes,
      customConnections: next.customConnections,
    });
    engine.group.quaternion.copy(orientation);
    engine.update(elapsed, pixelRatio);
    if (paused) engine.rotation.pause();
    current = next;
  };

  return {
    get group() {
      return engine.group;
    },
    get stats() {
      return engine.stats;
    },
    get config() {
      return current;
    },
    updateFrame(elapsedSeconds: number, rendererPixelRatio = 1): void {
      if (disposed) return;
      elapsed = elapsedSeconds;
      pixelRatio = rendererPixelRatio;
      engine.update(elapsedSeconds, rendererPixelRatio);
    },
    updateConfig(patch: DigitalEarthConfig): void {
      if (disposed) return;
      const next = resolveDigitalEarthConfig({ ...current, ...patch });
      const structural =
        patch.quality !== undefined ||
        patch.preset !== undefined ||
        patch.nodeCount !== undefined ||
        patch.decorativeNodeCount !== undefined ||
        patch.maxConnections !== undefined ||
        patch.connectionSamples !== undefined ||
        patch.transmissionPerConnection !== undefined ||
        patch.trailLength !== undefined ||
        patch.particleDensity !== undefined ||
        patch.background !== undefined ||
        patch.customNodes !== undefined ||
        patch.customConnections !== undefined;
      if (structural) rebuild(next);
      else engine.updateConfig(next.render);
    },
    setCustomNodes(nodes: readonly CustomNodeInput[]): void {
      if (disposed) return;
      rebuild(resolveDigitalEarthConfig({ ...current, customNodes: nodes }));
    },
    setCustomConnections(connections: readonly CustomConnectionInput[]): void {
      if (disposed) return;
      rebuild(resolveDigitalEarthConfig({ ...current, customConnections: connections }));
    },
    pause(): void {
      paused = true;
      engine.rotation.pause();
    },
    resume(): void {
      paused = false;
      engine.rotation.resume();
    },
    reset(): void {
      engine.rotation.reset();
    },
    attachInteraction(element: HTMLElement): void {
      if (!disposed) engine.attachInteraction(element);
    },
    setLayerVisible(layer: LayerName, visible: boolean): void {
      engine.setLayerVisible(layer, visible);
    },
    setReducedMotion(reduced: boolean): void {
      engine.setReducedMotion(reduced);
    },
    getState() {
      const quaternion = engine.rotation.quaternion;
      return {
        rotation: engine.rotation.state,
        paused,
        quaternion: { x: quaternion.x, y: quaternion.y, z: quaternion.z, w: quaternion.w },
      };
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      engine.dispose();
    },
  };
}
