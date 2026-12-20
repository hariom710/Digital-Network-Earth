import * as THREE from "three";

/** Creates a star field background layer for the Digital Earth globe. */
export interface StarFieldOptions {
  readonly enabled: boolean;
  readonly mode: "transparent" | "builtin" | "consumer";
  readonly starDensity: number;
  readonly movementSpeed: number;
  readonly starColors: readonly string[];
  readonly galaxyGlow: boolean;
  readonly density?: number; // internal: normalized 0-1
}

/** Creates a star field group that can be added to the Earth's group. */
export function createStarFieldLayer(
  background?: Partial<StarFieldOptions>,
  resources?: THREE.LoadingManager,
): StarFieldResult {
  const options: StarFieldOptions = {
    enabled: background?.enabled ?? false,
    mode: background?.mode ?? "transparent",
    starDensity: background?.starDensity ?? 0.5,
    movementSpeed: background?.movementSpeed ?? 0.1,
    starColors: background?.starColors ?? ["#E2E8F0", "#22D3EE", "#8B5CF6"],
    galaxyGlow: background?.galaxyGlow ?? false,
    density: background?.density ?? 0.5,
  };

  const geometry = new THREE.BufferGeometry();
  const starCount = Math.floor(6000 * options.density);
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const sizes = new Float32Array(starCount * 1);

  const colorObjects: THREE.Color[] = [];
  for (const hex of options.starColors) {
    colorObjects.push(new THREE.Color(hex));
  }

  for (let i = 0; i < starCount; i++) {
    // Spherical distribution with more stars near the center
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = 1 + Math.random() * 0.5;

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);

    // Pick a color from the configured palette
    const colorIndex = i % colorObjects.length;
    const color = colorObjects[colorIndex];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    // Size based on density
    sizes[i] = 0.02 + Math.random() * 0.03;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMovementSpeed: { value: options.movementSpeed },
      uStarDensity: { value: options.starDensity },
      uGalaxyGlow: { value: options.galaxyGlow ? 1 : 0 },
    },
    vertexShader: /* glsl */ `
      attribute float size;
      attribute vec3 color;
      varying float vSize;
      varying vec3 vColor;
      uniform float uTime;
      uniform float uMovementSpeed;
      uniform float uStarDensity;

      void main() {
        vSize = size;
        vColor = color;
        vec3 pos = position;
        
        // Slow rotation of the star field
        float angle = uTime * uMovementSpeed;
        float cz = cos(angle);
        float sz = sin(angle);
        
        // Rotate around Y axis
        vec3 rotated = pos;
        rotated.x = pos.x * cz - pos.z * sz;
        rotated.z = pos.x * sz + pos.z * cz;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(rotated, 1.0);
        gl_PointSize = size * uStarDensity * 2.0;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vSize;
      uniform float uGalaxyGlow;

      void main() {
        float alpha = smoothstep(0.2, 1.0, vSize / 0.1);
        
        if (uGalaxyGlow > 0.5) {
          // Add subtle galaxy-like swirl
          float r = length(gl_PointCoord - 0.5);
          float angle = atan(r, 0.1) + 0.01;
          float spiral = sin(angle * 6.0) * 0.1;
          alpha *= 1.0 + spiral;
        }
        
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
  });

  const stars = new THREE.Points(geometry, material);
  stars.name = "star-field";

  let elapsed = 0;

  const update = (deltaSeconds: number): void => {
    elapsed += deltaSeconds;
    material.uniforms.uTime.value = elapsed;
  };

  return {
    group: new THREE.Group().add(stars),
    update,
    dispose: (): void => {
      stars.geometry.dispose();
      stars.material.dispose();
    },
  };
}

export type { StarFieldOptions };