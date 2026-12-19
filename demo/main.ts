import * as THREE from "three";

import {
  AnimationClock,
  createGlobeEngine,
  decodeLandAsset,
  LIBRARY_VERSION,
  validateLandAsset,
  type LandAssetManifest,
  type LayerName,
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
const fixedTime = Number(parameters.get("time") ?? "NaN");
const layerFilter = parameters.get("layer");
const view = parameters.get("view") ?? "front";
const dprOverride = Number(parameters.get("dpr") ?? "NaN");

const manifest = manifestJson as LandAssetManifest;
const manifestBytes = manifest.byteLength;
const initializationStart = performance.now();

const response = await fetch(particlesUrl).catch((error: unknown) => fail(String(error)));
if (!response.ok) fail(`geographic asset fetch failed: HTTP ${response.status}`);
const buffer = await response.arrayBuffer();
if (buffer.byteLength !== manifestBytes) fail("geographic asset byte length mismatch");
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

const engine = createGlobeEngine({ landPositions });
scene.add(engine.group);
if (layerFilter) {
  for (const name of [
    "ocean",
    "continents",
    "nodes",
    "connections",
    "transmission",
  ] as LayerName[]) {
    engine.setLayerVisible(name, name === layerFilter);
  }
}

const clock = new AnimationClock();
if (Number.isFinite(fixedTime)) clock.setTime(fixedTime);

const initializationMs = performance.now() - initializationStart;
if (status) status.textContent = `core ${LIBRARY_VERSION} — WebGL 2 ready`;
if (statsElement) {
  statsElement.textContent =
    `particles ${engine.stats.particleCount} · nodes ${engine.stats.nodeCount} · ` +
    `connections ${engine.stats.connectionCount} · transmission points ${engine.stats.transmissionPointCount}`;
}

let frameCount = 0;
let frameTimeSum = 0;
let lastFrameStart = performance.now();

function renderFrame(timestamp: number): void {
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
  requestAnimationFrame(renderFrame);
}
requestAnimationFrame(renderFrame);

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
  getInfo: () => ({
    frames: frameCount,
    averageCpuFrameMs: frameTimeSum / Math.max(1, frameCount),
    lastFrameStart,
    drawCalls: renderer.info.render.calls,
    points: renderer.info.render.points,
    triangles: renderer.info.render.triangles,
    elapsed: clock.elapsed,
    paused: clock.isPaused,
  }),
};
(window as unknown as { __dneDebug: typeof debug }).__dneDebug = debug;
