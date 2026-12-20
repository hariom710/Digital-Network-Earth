import * as THREE from "three";

import {
  AnimationClock,
  createGlobeEngine,
  decodeLandAsset,
  LIBRARY_VERSION,
  validateLandAsset,
  type BackgroundConfig,
  type LandAssetManifest,
  type LayerName,
  type RenderConfigPatch,
} from "../src/index.ts";
import particlesUrl from "../assets/geography/runtime/land-particles.bin?url";
import manifestJson from "../assets/geography/runtime/land-particles.manifest.json";

const app = document.querySelector<HTMLElement>("#app");
const status = document.querySelector<HTMLElement>("#status");
const statsElement = document.querySelector<HTMLElement>("#stats");
const perfElement = document.querySelector<HTMLElement>("#perf");
const errorElement = document.querySelector<HTMLElement>("#error");

function fail(message: string): never {
  if (errorElement) {
    errorElement.style.display = "grid";
    errorElement.textContent = `Initialization error: ${message}`;
  }
  throw new Error(message);
}

const parameters = new URLSearchParams(window.location.search);
const numeric = (name: string): number => Number(parameters.get(name) ?? "NaN");
const flag = (name: string, fallback: boolean): boolean => {
  const value = parameters.get(name);
  return value === null ? fallback : value !== "0" && value !== "false";
};

const fixedTime = numeric("time");
const layerFilter = parameters.get("layer");
const view = parameters.get("view") ?? "front";
const dprOverride = numeric("dpr");
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const reducedMotion = flag("reduced", motionQuery.matches);
const rotationEnabled = flag("rotate", true);
const interactionEnabled = flag("interaction", true);
const atmosphereEnabled = flag("atmosphere", true);
const backgroundEnabled = flag("background", false);
const backgroundMode = (parameters.get("bgMode") ?? "transparent") as BackgroundConfig["mode"];
const backgroundDensity = numeric("bgDensity");
const backgroundSpeed = numeric("bgSpeed");
const backgroundGalaxy = flag("bgGalaxy", false);
const backgroundColorsParam = parameters.get("bgColors");

const manifest = manifestJson as LandAssetManifest;
const initializationStart = performance.now();
const response = await fetch(particlesUrl).catch((error: unknown) => fail(String(error)));
if (!response.ok) fail(`geographic asset fetch failed: HTTP ${response.status}`);
const buffer = await response.arrayBuffer();
if (buffer.byteLength !== manifest.byteLength) fail("geographic asset byte length mismatch");
try {
  validateLandAsset(buffer, manifest);
} catch (error) {
  fail(
    `geographic asset validation failed: ${error instanceof Error ? error.message : String(error)}`,
  );
}
const landPositions = decodeLandAsset(buffer);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
});
if (!renderer.capabilities.isWebGL2) fail("WebGL 2 is required");
const pixelRatio =
  Number.isFinite(dprOverride) && dprOverride > 0
    ? dprOverride
    : Math.min(window.devicePixelRatio, 2);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
app?.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
const viewpoints: Record<string, readonly [number, number, number]> = {
  front: [0, 0.15, 3.15],
  side: [3.15, 0.1, 0.15],
  top: [0, 3.2, 0.05],
  back: [0, 0.1, -3.15],
};
const position = viewpoints[view] ?? viewpoints.front ?? [0, 0.15, 3.15];
camera.position.set(position[0], position[1], position[2]);
camera.lookAt(0, 0, 0);

const speed = numeric("speed");
const direction = numeric("dir") === -1 ? -1 : 1;
const config: RenderConfigPatch = {
  rotation: {
    enabled: rotationEnabled,
    speed: Number.isFinite(speed) ? speed : 0.075,
    direction,
    reducedMotion,
  },
  atmosphere: {
    enabled: atmosphereEnabled,
    intensity: Number.isFinite(numeric("atmIntensity")) ? numeric("atmIntensity") : 0.42,
  },
};
const background: Partial<BackgroundConfig> = {
  enabled: backgroundEnabled,
  mode: backgroundMode,
  starDensity: Number.isFinite(backgroundDensity) ? backgroundDensity : 0.5,
  movementSpeed: Number.isFinite(backgroundSpeed) ? backgroundSpeed : 0.1,
  galaxyGlow: backgroundGalaxy,
  ...(backgroundColorsParam
    ? { starColors: backgroundColorsParam.split(",").filter((value) => value.length > 0) }
    : {}),
};
const engine = createGlobeEngine({ landPositions, config, background });
scene.add(engine.group);
if (interactionEnabled) engine.attachInteraction(renderer.domElement);
if (layerFilter) {
  for (const name of [
    "ocean",
    "continents",
    "nodes",
    "connections",
    "transmission",
    "atmosphere",
  ] as LayerName[]) {
    engine.setLayerVisible(name, name === layerFilter);
  }
}

const clock = new AnimationClock();
if (Number.isFinite(fixedTime)) clock.setTime(fixedTime);
if (flag("paused", false)) clock.pause();

motionQuery.addEventListener("change", (event) => engine.setReducedMotion(event.matches));

const initializationMs = performance.now() - initializationStart;
if (status) {
  status.textContent = `core ${LIBRARY_VERSION} — WebGL 2 ready${reducedMotion ? " — reduced motion" : ""}`;
}
if (statsElement) {
  statsElement.textContent =
    `particles ${engine.stats.particleCount} · nodes ${engine.stats.nodeCount} · ` +
    `connections ${engine.stats.connectionCount} · transmission points ${engine.stats.transmissionPointCount}`;
}

let frameCount = 0;
let frameTimeSum = 0;
let lastFrameStart = performance.now();
let animationFrameId = 0;
let disposed = false;

function renderFrame(timestamp: number): void {
  if (disposed) return;
  const frameStart = performance.now();
  const snapshot = clock.update(timestamp);
  engine.update(snapshot.elapsed, pixelRatio);
  renderer.render(scene, camera);
  const frameMs = performance.now() - frameStart;
  frameTimeSum += frameMs;
  frameCount += 1;
  if (perfElement && frameCount % 30 === 0) {
    const info = renderer.info.render;
    perfElement.textContent =
      `draw calls ${info.calls} · points ${info.points} · triangles ${info.triangles} · ` +
      `avg CPU frame ${(frameTimeSum / frameCount).toFixed(2)} ms`;
  }
  lastFrameStart = frameStart;
  animationFrameId = requestAnimationFrame(renderFrame);
}
animationFrameId = requestAnimationFrame(renderFrame);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});

const debug = {
  version: LIBRARY_VERSION,
  stats: engine.stats,
  initializationMs,
  renderer,
  engine,
  clock,
  camera,
  reducedMotion,
  getInfo: () => ({
    frames: frameCount,
    averageCpuFrameMs: frameTimeSum / Math.max(1, frameCount),
    lastFrameStart,
    drawCalls: renderer.info.render.calls,
    points: renderer.info.render.points,
    triangles: renderer.info.render.triangles,
    elapsed: clock.elapsed,
    paused: clock.isPaused,
    rotationState: engine.rotation.state,
    rotationQuaternion: {
      x: engine.rotation.quaternion.x,
      y: engine.rotation.quaternion.y,
      z: engine.rotation.quaternion.z,
      w: engine.rotation.quaternion.w,
    },
    autoRotationBlend: engine.rotation.autoRotationBlend,
    backgroundEnabled,
    backgroundStars: (() => {
      const starField = engine.group.getObjectByName("star-field");
      if (!(starField instanceof THREE.Points) || !starField.visible) return 0;
      return starField.geometry.getAttribute("position").count;
    })(),
    backgroundTime: (() => {
      const starField = engine.group.getObjectByName("star-field");
      if (!(starField instanceof THREE.Points)) return 0;
      const material = starField.material as THREE.ShaderMaterial;
      const uniform = material.uniforms["uTime"] as { value: number } | undefined;
      return uniform?.value ?? 0;
    })(),
  }),
  setRotationSpeed: (value: number) => engine.rotation.setSpeed(value),
  setRotationDirection: (value: 1 | -1) => engine.rotation.setDirection(value),
  pauseRotation: () => engine.rotation.pause(),
  resumeRotation: () => engine.rotation.resume(),
  resetRotation: () => engine.rotation.reset(),
  pause: () => clock.pause(),
  resume: () => clock.resume(),
  dispose: () => {
    disposed = true;
    cancelAnimationFrame(animationFrameId);
    engine.dispose();
    renderer.dispose();
  },
};
(window as unknown as { __dneDebug: typeof debug }).__dneDebug = debug;
