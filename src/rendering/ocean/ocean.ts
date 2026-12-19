import * as THREE from "three";
import type { RenderConfig } from "../../config/visual.ts";
import type { ResourceManager } from "../../core/resource-manager.ts";
import { oceanFragmentShader, oceanVertexShader } from "../../shaders/ocean-shader.ts";

export interface OceanLayer {
  readonly mesh: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  readonly uniforms: {
    uOceanColor: { value: THREE.Color };
    uRimColor: { value: THREE.Color };
    uRimStrength: { value: number };
    uIllumination: { value: number };
  };
  dispose(): void;
}

function hex(value: string): THREE.Color {
  return new THREE.Color(value);
}

export function createOceanLayer(config: RenderConfig, resources: ResourceManager): OceanLayer {
  const geometry = resources.track(new THREE.SphereGeometry(config.oceanRadius, 48, 32));
  const uniforms = {
    uOceanColor: { value: hex(config.palette.ocean) },
    uRimColor: { value: hex(config.oceanShading.rimColor) },
    uRimStrength: { value: config.oceanShading.rimStrength },
    uIllumination: { value: config.oceanShading.illumination },
  };
  const material = resources.track(
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: oceanVertexShader,
      fragmentShader: oceanFragmentShader,
      transparent: false,
      depthWrite: true,
      depthTest: true,
      side: THREE.FrontSide,
    }),
  );
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "ocean-sphere";
  mesh.renderOrder = 0;
  return {
    mesh,
    uniforms,
    dispose: () => {
      mesh.removeFromParent();
    },
  };
}
