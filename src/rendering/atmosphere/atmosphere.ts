import * as THREE from "three";
import type { RenderConfig } from "../../config/visual.ts";
import type { ResourceManager } from "../../core/resource-manager.ts";
import {
  atmosphereFragmentShader,
  atmosphereVertexShader,
} from "../../shaders/atmosphere-shader.ts";

export interface AtmosphereLayer {
  readonly mesh: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  readonly uniforms: {
    uColor: { value: THREE.Color };
    uSecondaryColor: { value: THREE.Color };
    uIntensity: { value: number };
    uExponent: { value: number };
    uOpacity: { value: number };
    uInnerRim: { value: number };
    uOuterGlow: { value: number };
  };
  dispose(): void;
}

export function createAtmosphereLayer(
  config: RenderConfig,
  resources: ResourceManager,
): AtmosphereLayer {
  const geometry = resources.track(new THREE.SphereGeometry(config.atmosphere.radius, 64, 48));
  const uniforms = {
    uColor: { value: new THREE.Color(config.atmosphere.color) },
    uSecondaryColor: { value: new THREE.Color(config.atmosphere.secondaryColor) },
    uIntensity: { value: config.atmosphere.intensity },
    uExponent: { value: config.atmosphere.exponent },
    uOpacity: { value: config.atmosphere.opacity },
    uInnerRim: { value: config.atmosphere.innerRim },
    uOuterGlow: { value: config.atmosphere.outerGlow },
  };
  const material = resources.track(
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    }),
  );
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "atmosphere";
  mesh.renderOrder = 5;
  mesh.visible = config.atmosphere.enabled;
  return {
    mesh,
    uniforms,
    dispose: () => {
      mesh.removeFromParent();
    },
  };
}
