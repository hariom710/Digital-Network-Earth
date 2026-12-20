import * as THREE from "three";
import type { ResolvedBackgroundConfig } from "../../config/public.ts";
import type { ResourceManager } from "../../core/resource-manager.ts";
import {
  backgroundGradientFragmentShader,
  backgroundGradientVertexShader,
  starFieldFragmentShader,
  starFieldVertexShader,
} from "../../shaders/star-field-shader.ts";

/** Typed uniform contract for the star-field shader. */
export type StarFieldUniforms = {
  readonly uTime: { value: number };
  readonly uMovementSpeed: { value: number };
  readonly uStarDensity: { value: number };
  readonly uGalaxyGlow: { value: number };
  readonly uPixelRatio: { value: number };
};

/** Lifecycle and rendering result of a star-field layer. */
export interface StarFieldLayer {
  readonly group: THREE.Group;
  readonly uniforms: StarFieldUniforms;
  readonly starCount: number;
  readonly depthLayers: number;
  update(elapsedSeconds: number, pixelRatio: number, earthQuaternion: THREE.Quaternion): void;
  setReducedMotion(reduced: boolean): void;
  dispose(): void;
}

const DEFAULT_STAR_COLOR = "#E2E8F0";
const MIN_STARS = 200;
const MAX_STARS = 9000;
const DEPTH_LAYERS = 3;

/** Creates a GPU-batched animated star field owned by the supplied ResourceManager. */
export function createStarFieldLayer(
  config: ResolvedBackgroundConfig,
  resources: ResourceManager,
): StarFieldLayer {
  const starCount = Math.max(
    MIN_STARS,
    Math.round(THREE.MathUtils.clamp(config.starDensity, 0, 1) * MAX_STARS),
  );
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const sizes = new Float32Array(starCount);
  const depths = new Float32Array(starCount);

  const palette = config.starColors.map((hex) => new THREE.Color(hex));
  const fallback = new THREE.Color(DEFAULT_STAR_COLOR);

  for (let index = 0; index < starCount; index += 1) {
    const layer = index % DEPTH_LAYERS;
    const depth = layer / (DEPTH_LAYERS - 1);
    // Distant layers are placed farther from the origin than near layers.
    const radius = 18 + depth * 22;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[index * 3 + 2] = radius * Math.cos(phi);

    const color = palette[index % palette.length] ?? fallback;
    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;

    sizes[index] = 0.35 + (1 - depth) * 0.65 + Math.random() * 0.25;
    depths[index] = depth;
  }

  const geometry = resources.track(new THREE.BufferGeometry());
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aDepth", new THREE.BufferAttribute(depths, 1));
  // Stars are a background: never clipped by the near Earth geometry.
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);

  const uniforms: StarFieldUniforms = {
    uTime: { value: 0 },
    uMovementSpeed: { value: config.movementSpeed },
    uStarDensity: { value: config.starDensity },
    uGalaxyGlow: { value: config.galaxyGlow ? 1 : 0 },
    uPixelRatio: { value: 1 },
  };
  const material = resources.track(
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: starFieldVertexShader,
      fragmentShader: starFieldFragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );

  // Transparent and consumer-owned modes keep the background optional.
  const enabled = config.enabled && config.mode !== "consumer";
  const points = new THREE.Points(geometry, material);
  points.name = "star-field";
  points.frustumCulled = false;
  points.visible = enabled;
  points.renderOrder = -1;

  // Built-in mode adds a subtle cool→warm cosmic gradient behind the stars.
  // Transparent and consumer modes never render it.
  const gradientGeometry = resources.track(new THREE.SphereGeometry(45, 32, 16));
  const gradientMaterial = resources.track(
    new THREE.ShaderMaterial({
      vertexShader: backgroundGradientVertexShader,
      fragmentShader: backgroundGradientFragmentShader,
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
    }),
  );
  const gradient = new THREE.Mesh(gradientGeometry, gradientMaterial);
  gradient.name = "background-gradient";
  gradient.renderOrder = -2;
  gradient.visible = config.enabled && config.mode === "builtin";

  const group = new THREE.Group();
  group.name = "star-field-group";
  group.add(gradient, points);

  let reducedMotion = config.reducedMotion;
  const inverse = new THREE.Quaternion();

  return {
    group,
    uniforms,
    starCount,
    depthLayers: DEPTH_LAYERS,
    update(elapsedSeconds: number, pixelRatio: number, earthQuaternion: THREE.Quaternion): void {
      uniforms.uTime.value = reducedMotion || !enabled ? 0 : elapsedSeconds;
      uniforms.uPixelRatio.value = pixelRatio;
      // Counter-rotate so the background never inherits the Earth's orientation.
      inverse.copy(earthQuaternion).invert();
      group.quaternion.copy(inverse);
    },
    setReducedMotion(reduced: boolean): void {
      reducedMotion = reduced;
      uniforms.uTime.value = reduced ? 0 : uniforms.uTime.value;
    },
    dispose(): void {
      group.clear();
    },
  };
}
