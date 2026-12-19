import * as THREE from "three";
import type { RenderConfig } from "../../config/visual.ts";
import type { ResourceManager } from "../../core/resource-manager.ts";
import type { NetworkConnection, NetworkNode } from "../../network/types.ts";
import {
  transmissionFragmentShader,
  transmissionVertexShader,
} from "../../shaders/transmission-shader.ts";
import { hexToRgb } from "../../network/node-generator.ts";

export interface TransmissionLayer {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly count: number;
  readonly uniforms: {
    uTime: { value: number };
    uPixelRatio: { value: number };
    uRadius: { value: number };
    uSpeedScale: { value: number };
  };
}

export function createTransmissionLayer(
  nodes: readonly NetworkNode[],
  connections: readonly NetworkConnection[],
  config: RenderConfig,
  resources: ResourceManager,
): TransmissionLayer {
  const trailCount = config.trailLength + 1;
  const count = connections.length * config.transmissionPerConnection * trailCount;
  const starts = new Float32Array(count * 3);
  const ends = new Float32Array(count * 3);
  const motionA = new Float32Array(count * 3);
  const motionB = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const elevations = new Float32Array(count);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  const trails = new Float32Array(count);
  const trailCounts = new Float32Array(count);
  const sizes = new Float32Array(count);
  const highlight = hexToRgb(config.palette.highlight);
  const cyan = hexToRgb(config.palette.cyan);

  let cursor = 0;
  for (const connection of connections) {
    const source = nodes[connection.source];
    const target = nodes[connection.target];
    if (!source || !target) throw new RangeError("transmission references an unknown node");
    for (let head = 0; head < config.transmissionPerConnection; head += 1) {
      for (let trail = 0; trail < trailCount; trail += 1) {
        const index = cursor;
        const offset = index * 3;
        starts[offset] = source.base.x;
        starts[offset + 1] = source.base.y;
        starts[offset + 2] = source.base.z;
        ends[offset] = target.base.x;
        ends[offset + 1] = target.base.y;
        ends[offset + 2] = target.base.z;
        motionA[offset] = source.motion.phase;
        motionA[offset + 1] = source.motion.amplitude;
        motionA[offset + 2] = source.motion.frequency;
        motionB[offset] = target.motion.phase;
        motionB[offset + 1] = target.motion.amplitude;
        motionB[offset + 2] = target.motion.frequency;
        const color = trail === 0 ? highlight : cyan;
        colors[offset] = color[0];
        colors[offset + 1] = color[1];
        colors[offset + 2] = color[2];
        elevations[index] = connection.elevation;
        speeds[index] =
          config.transmissionSpeed * (0.85 + 0.3 * ((head + 1) / config.transmissionPerConnection));
        phases[index] = connection.phase / (Math.PI * 2) + head * 0.37;
        trails[index] = trail;
        trailCounts[index] = trailCount - 1;
        sizes[index] = trail === 0 ? 4.2 : 3;
        cursor += 1;
      }
    }
  }

  const geometry = resources.track(new THREE.BufferGeometry());
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("aStart", new THREE.BufferAttribute(starts, 3));
  geometry.setAttribute("aEnd", new THREE.BufferAttribute(ends, 3));
  geometry.setAttribute("aMotionA", new THREE.BufferAttribute(motionA, 3));
  geometry.setAttribute("aMotionB", new THREE.BufferAttribute(motionB, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aElevation", new THREE.BufferAttribute(elevations, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aTrail", new THREE.BufferAttribute(trails, 1));
  geometry.setAttribute("aTrailCount", new THREE.BufferAttribute(trailCounts, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.computeBoundingSphere();

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uRadius: { value: config.radius },
    uSpeedScale: { value: 1 },
  };
  const material = resources.track(
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: transmissionVertexShader,
      fragmentShader: transmissionFragmentShader,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const points = new THREE.Points(geometry, material);
  points.name = "data-transmission";
  points.frustumCulled = false;
  points.renderOrder = 4;
  return { points, count, uniforms };
}
