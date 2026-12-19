import * as THREE from "three";
import type { ResourceManager } from "../../core/resource-manager.ts";

export interface OceanLayer {
  readonly mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  dispose(): void;
}

export function createOceanLayer(
  radius: number,
  color: string,
  resources: ResourceManager,
): OceanLayer {
  const geometry = resources.track(new THREE.SphereGeometry(radius, 48, 32));
  const material = resources.track(
    new THREE.MeshBasicMaterial({
      color,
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
    dispose: () => {
      mesh.removeFromParent();
    },
  };
}
