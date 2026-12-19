import * as THREE from "three";
import { AnimationClock } from "../animation/animation-clock.ts";
import type { DigitalEarthConfig } from "../config/public.ts";
import { resolveDigitalEarthConfig } from "../config/public.ts";
import { createDigitalEarth, type DigitalEarthInstance } from "../core/digital-earth.ts";
import { loadLandAsset } from "../geography/asset-loader.ts";
import { WebglRecovery, type ContextState } from "../lifecycle/webgl-recovery.ts";

export interface StandaloneEarthHandle {
  readonly ready: Promise<void>;
  readonly canvas: HTMLCanvasElement;
  updateConfig(patch: DigitalEarthConfig): void;
  pause(): void;
  resume(): void;
  reset(): void;
  getStats(): DigitalEarthInstance["stats"] | null;
  getContextState(): ContextState;
  dispose(): void;
}

export interface StandaloneOptions {
  readonly onError?: (error: Error) => void;
  readonly onContextState?: (state: ContextState) => void;
}

export async function mountDigitalEarth(
  container: HTMLElement,
  config: DigitalEarthConfig = {},
  options: StandaloneOptions = {},
): Promise<StandaloneEarthHandle> {
  let resolved = resolveDigitalEarthConfig(config);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  if (!renderer.capabilities.isWebGL2) {
    renderer.dispose();
    throw new Error("WebGL 2 is required for Digital Network Earth");
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  container.appendChild(renderer.domElement);

  const cameraConfig = resolved.camera;
  const camera = new THREE.PerspectiveCamera(
    cameraConfig.fov,
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    cameraConfig.near,
    cameraConfig.far,
  );
  camera.position.set(...cameraConfig.position);
  camera.lookAt(0, 0, 0);
  const scene = new THREE.Scene();
  const clock = new AnimationClock();
  let earth: DigitalEarthInstance | null = null;
  let disposed = false;
  let contextState: ContextState = "ok";
  let frameId = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, resolved.render.maxDpr);

  const fail = (error: unknown): Error => {
    const instance = error instanceof Error ? error : new Error(String(error));
    options.onError?.(instance);
    return instance;
  };

  try {
    if (resolved.landPositions) {
      earth = createDigitalEarth(resolved);
    } else {
      if (!resolved.assetUrl)
        throw new Error("either config.landPositions or config.assetUrl is required");
      const loaded = await loadLandAsset(resolved.assetUrl);
      if (disposed) throw new Error("mount was disposed during asset loading");
      earth = createDigitalEarth({ ...resolved, landPositions: loaded.positions });
    }
  } catch (error) {
    renderer.dispose();
    renderer.domElement.remove();
    throw fail(error);
  }

  scene.add(earth.group);
  earth.attachInteraction(renderer.domElement);

  const resize = (): void => {
    if (disposed) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, resolved.render.maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  const onWheel = (event: WheelEvent): void => {
    if (!resolved.camera.zoom || disposed) return;
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const distance = camera.position.length();
    const next = Math.max(
      resolved.camera.minDistance,
      Math.min(resolved.camera.maxDistance, distance + event.deltaY * 0.002),
    );
    camera.position.setLength(next);
    camera.lookAt(0, 0, 0);
  };
  renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

  const recovery = new WebglRecovery(renderer.domElement, {
    onLost: () => {
      contextState = "lost";
      options.onContextState?.("lost");
    },
    onRestored: () => {
      contextState = "ok";
      options.onContextState?.("restored");
      resize();
    },
    onError: (message) => options.onError?.(new Error(message)),
  });

  const renderFrame = (timestamp: number): void => {
    if (disposed) return;
    frameId = requestAnimationFrame(renderFrame);
    if (contextState === "lost" || !earth) return;
    const snapshot = clock.update(timestamp);
    earth.updateFrame(snapshot.elapsed, dpr);
    renderer.render(scene, camera);
  };
  frameId = requestAnimationFrame(renderFrame);

  return {
    ready: Promise.resolve(),
    canvas: renderer.domElement,
    updateConfig(patch: DigitalEarthConfig): void {
      if (disposed || !earth) return;
      resolved = resolveDigitalEarthConfig({ ...resolved, ...patch });
      earth.updateConfig(resolved);
      resize();
    },
    pause(): void {
      clock.pause();
      earth?.pause();
    },
    resume(): void {
      clock.resume();
      earth?.resume();
    },
    reset(): void {
      earth?.reset();
      camera.position.set(...resolved.camera.position);
      camera.lookAt(0, 0, 0);
    },
    getStats: () => earth?.stats ?? null,
    getContextState: () => contextState,
    dispose(): void {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      renderer.domElement.removeEventListener("wheel", onWheel);
      recovery.dispose();
      earth?.dispose();
      scene.clear();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
