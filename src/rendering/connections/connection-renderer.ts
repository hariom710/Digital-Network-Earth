import * as THREE from "three";
import type { RenderConfig } from "../../config/visual.ts";
import type { ResourceManager } from "../../core/resource-manager.ts";
import type { NetworkConnection, NetworkNode } from "../../network/types.ts";
import {
  connectionFragmentShader,
  connectionVertexShader,
} from "../../shaders/connection-shader.ts";

export interface ConnectionLayer {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly count: number;
  readonly uniforms: {
    uTime: { value: number };
    uRadius: { value: number };
    uThickness: { value: number };
    uOpacity: { value: number };
  };
}

export function createConnectionLayer(
  nodes: readonly NetworkNode[],
  connections: readonly NetworkConnection[],
  config: RenderConfig,
  resources: ResourceManager,
): ConnectionLayer {
  const samples = config.connectionSamples;
  const perConnection = (samples + 1) * 2;
  const vertexCount = connections.length * perConnection;
  const starts = new Float32Array(vertexCount * 3);
  const ends = new Float32Array(vertexCount * 3);
  const motionA = new Float32Array(vertexCount * 3);
  const motionB = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const elevations = new Float32Array(vertexCount);
  const ts = new Float32Array(vertexCount);
  const sides = new Float32Array(vertexCount);
  const phases = new Float32Array(vertexCount);
  const indices: number[] = [];

  connections.forEach((connection, connectionIndex) => {
    const source = nodes[connection.source];
    const target = nodes[connection.target];
    if (!source || !target) throw new RangeError("connection references an unknown node");
    for (let step = 0; step <= samples; step += 1) {
      const t = step / samples;
      for (let sideIndex = 0; sideIndex < 2; sideIndex += 1) {
        const vertex = connectionIndex * perConnection + step * 2 + sideIndex;
        const offset = vertex * 3;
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
        colors[offset] = connection.color[0];
        colors[offset + 1] = connection.color[1];
        colors[offset + 2] = connection.color[2];
        elevations[vertex] = connection.elevation;
        ts[vertex] = t;
        sides[vertex] = sideIndex === 0 ? -1 : 1;
        phases[vertex] = connection.phase;
      }
    }
    const base = connectionIndex * perConnection;
    for (let step = 0; step < samples; step += 1) {
      const a = base + step * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });

  const geometry = resources.track(new THREE.BufferGeometry());
  geometry.setAttribute("aStart", new THREE.BufferAttribute(starts, 3));
  geometry.setAttribute("aEnd", new THREE.BufferAttribute(ends, 3));
  geometry.setAttribute("aMotionA", new THREE.BufferAttribute(motionA, 3));
  geometry.setAttribute("aMotionB", new THREE.BufferAttribute(motionB, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aElevation", new THREE.BufferAttribute(elevations, 1));
  geometry.setAttribute("aT", new THREE.BufferAttribute(ts, 1));
  geometry.setAttribute("aSide", new THREE.BufferAttribute(sides, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(vertexCount * 3), 3),
  );
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();

  const uniforms = {
    uTime: { value: 0 },
    uRadius: { value: config.radius },
    uThickness: { value: config.connectionThickness },
    uOpacity: { value: 0.75 },
  };
  const material = resources.track(
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: connectionVertexShader,
      fragmentShader: connectionFragmentShader,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  );
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "network-connections";
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return { mesh, count: connections.length, uniforms };
}
