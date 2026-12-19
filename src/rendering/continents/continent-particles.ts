import * as THREE from "three";
import type { RenderConfig } from "../../config/visual.ts";
import type { ResourceManager } from "../../core/resource-manager.ts";
import { createSeededRandom } from "../../geography/seeded-random.ts";
import { continentFragmentShader, continentVertexShader } from "../../shaders/continent-shader.ts";

export interface ContinentLayer {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly count: number;
  readonly uniforms: {
    uTime: { value: number };
    uPixelRatio: { value: number };
    uRadius: { value: number };
    uSizeScale: { value: number };
    uOpacity: { value: number };
  };
}

function mix(a: readonly number[], b: readonly number[], t: number): [number, number, number] {
  return [
    (a[0] ?? 0) * (1 - t) + (b[0] ?? 0) * t,
    (a[1] ?? 0) * (1 - t) + (b[1] ?? 0) * t,
    (a[2] ?? 0) * (1 - t) + (b[2] ?? 0) * t,
  ];
}

function fromHex(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

export function createContinentLayer(
  landPositions: Float32Array,
  config: RenderConfig,
  resources: ResourceManager,
): ContinentLayer {
  const totalParticles = landPositions.length / 3;
  const count = Math.max(1, Math.floor(totalParticles * config.particleDensity));
  const stride = totalParticles / count;
  const sampledPositions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const source = Math.floor(index * stride) * 3;
    const target = index * 3;
    sampledPositions[target] = landPositions[source] ?? 0;
    sampledPositions[target + 1] = landPositions[source + 1] ?? 0;
    sampledPositions[target + 2] = landPositions[source + 2] ?? 0;
  }
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const cyan = fromHex(config.palette.cyan);
  const blue = fromHex(config.palette.blue);
  const violet = fromHex(config.palette.violet);
  const magenta = fromHex(config.palette.magenta);
  const highlight = fromHex(config.palette.highlight);
  const random = createSeededRandom(config.seed ^ 0x31c4a7);

  for (let index = 0; index < count; index += 1) {
    const offset = index * 3;
    const x = sampledPositions[offset] ?? 0;
    const y = sampledPositions[offset + 1] ?? 0;
    const z = sampledPositions[offset + 2] ?? 0;
    const latitude = Math.asin(Math.max(-1, Math.min(1, y)));
    const longitude = Math.atan2(z, x);
    const latFactor = Math.abs(latitude) / (Math.PI / 2);
    const wave = 0.5 + 0.5 * Math.sin(longitude * 2.2 + latitude * 1.5);
    let color = mix(cyan, blue, Math.min(1, latFactor * 1.3 + wave * 0.25));
    color = mix(color, violet, Math.max(0, latFactor - 0.35) * 1.4);
    color = mix(color, magenta, Math.max(0, wave - 0.72) * 1.6);
    if (random() > 0.985) color = mix(color, highlight, 0.8);
    colors[offset] = color[0];
    colors[offset + 1] = color[1];
    colors[offset + 2] = color[2];
    sizes[index] = 0.75 + random() * 0.55;
    phases[index] = random() * Math.PI * 2;
  }

  const geometry = resources.track(new THREE.BufferGeometry());
  geometry.setAttribute("position", new THREE.BufferAttribute(sampledPositions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.computeBoundingSphere();

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uRadius: { value: config.radius + 0.003 },
    uSizeScale: { value: config.particleSize },
    uOpacity: { value: 0.95 },
  };
  const material = resources.track(
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: continentVertexShader,
      fragmentShader: continentFragmentShader,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    }),
  );
  const points = new THREE.Points(geometry, material);
  points.name = "continent-particles";
  points.renderOrder = 1;
  return { points, count, uniforms };
}
