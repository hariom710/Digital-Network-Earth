export const backgroundGradientVertexShader = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const backgroundGradientFragmentShader = /* glsl */ `
  precision highp float;
  varying vec3 vDirection;
  void main() {
    float t = clamp(0.5 + vDirection.x * 0.75, 0.0, 1.0);
    vec3 cool = vec3(0.035, 0.115, 0.30);
    vec3 warm = vec3(0.28, 0.035, 0.18);
    vec3 color = mix(cool, warm, t);
    float radial = 1.0 - clamp(length(vDirection.xy), 0.0, 1.0);
    color *= 0.72 + 0.28 * radial;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const starFieldVertexShader = /* glsl */ `
  attribute float size;
  attribute vec3 color;
  attribute float aDepth;
  uniform float uTime;
  uniform float uMovementSpeed;
  uniform float uStarDensity;
  uniform float uPixelRatio;
  varying float vSize;
  varying vec3 vColor;
  varying float vDepth;

  void main() {
    vSize = size;
    vColor = color;
    vDepth = aDepth;

    // Parallax: nearer layers (lower depth) drift faster than distant layers.
    float speed = uMovementSpeed * (1.4 - aDepth);
    float angle = uTime * speed;
    float c = cos(angle);
    float s = sin(angle);
    vec3 p = position;
    vec3 rotated = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(rotated, 1.0);
    gl_PointSize = size * uStarDensity * uPixelRatio * 2.0;
  }
`;

export const starFieldFragmentShader = /* glsl */ `
  precision highp float;
  uniform float uGalaxyGlow;
  varying float vSize;
  varying vec3 vColor;
  varying float vDepth;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float alpha = smoothstep(0.5, 0.05, d);
    alpha *= smoothstep(0.0, 0.35, vSize);
    vec3 color = vColor;
    if (uGalaxyGlow > 0.5) {
      float spiral = sin(vDepth * 18.0 + d * 6.0) * 0.12;
      color *= 1.0 + spiral;
    }
    gl_FragColor = vec4(color, alpha);
  }
`;
