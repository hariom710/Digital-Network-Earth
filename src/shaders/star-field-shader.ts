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
