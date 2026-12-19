import * as THREE from "three";
import type { RenderConfig } from "../../config/visual.ts";
import type { ResourceManager } from "../../core/resource-manager.ts";
import type { NetworkNode } from "../../network/types.ts";
import { nodeFragmentShader, nodeVertexShader } from "../../shaders/node-shader.ts";

export interface NodeLayer {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly count: number;
  readonly uniforms: {
    uTime: { value: number };
    uPixelRatio: { value: number };
    uRadius: { value: number };
  };
}

export function createNodeLayer(
  nodes: readonly NetworkNode[],
  config: RenderConfig,
  resources: ResourceManager,
): NodeLayer {
  const positions = new Float32Array(nodes.length * 3);
  const colors = new Float32Array(nodes.length * 3);
  const sizes = new Float32Array(nodes.length);
  const pulsePhases = new Float32Array(nodes.length);
  const frequencies = new Float32Array(nodes.length);
  const intensities = new Float32Array(nodes.length);
  const motions = new Float32Array(nodes.length * 3);

  nodes.forEach((node, index) => {
    const offset = index * 3;
    positions[offset] = node.base.x;
    positions[offset + 1] = node.base.y;
    positions[offset + 2] = node.base.z;
    colors[offset] = node.color[0];
    colors[offset + 1] = node.color[1];
    colors[offset + 2] = node.color[2];
    sizes[index] = node.size;
    pulsePhases[index] = node.pulsePhase;
    frequencies[index] = node.pulseFrequency;
    intensities[index] = node.intensity;
    motions[offset] = node.motion.phase;
    motions[offset + 1] = node.motion.amplitude;
    motions[offset + 2] = node.motion.frequency;
  });

  const geometry = resources.track(new THREE.BufferGeometry());
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPulsePhase", new THREE.BufferAttribute(pulsePhases, 1));
  geometry.setAttribute("aPulseFrequency", new THREE.BufferAttribute(frequencies, 1));
  geometry.setAttribute("aIntensity", new THREE.BufferAttribute(intensities, 1));
  geometry.setAttribute("aMotion", new THREE.BufferAttribute(motions, 3));
  geometry.computeBoundingSphere();

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uRadius: { value: config.radius },
  };
  const material = resources.track(
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: nodeVertexShader,
      fragmentShader: nodeFragmentShader,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const points = new THREE.Points(geometry, material);
  points.name = "network-nodes";
  points.renderOrder = 3;
  return { points, count: nodes.length, uniforms };
}
