/** Shared GLSL functions. All animated layers use these identical definitions. */
export const SHARED_GLSL = /* glsl */ `
vec3 motionPosition(vec3 base, vec3 motion, float time) {
  vec3 u = normalize(base);
  float displacement = motion.y * sin(time * motion.z + motion.x);
  vec3 axis = vec3(-u.z, 0.0, u.x);
  if (length(axis) < 0.0001) axis = vec3(0.0, -u.z, u.y);
  return normalize(u + normalize(axis) * displacement);
}

vec3 arcPoint(vec3 a, vec3 b, float elevation, float t) {
  float d = clamp(dot(a, b), -0.9999, 0.9999);
  float omega = acos(d);
  float sinOmega = sin(omega);
  vec3 p;
  if (sinOmega < 0.0001) {
    p = mix(a, b, t);
  } else {
    float wa = sin((1.0 - t) * omega) / sinOmega;
    float wb = sin(t * omega) / sinOmega;
    p = a * wa + b * wb;
  }
  float lengthP = length(p);
  if (lengthP < 0.0001) return a * (1.0 + elevation * sin(3.14159265 * t));
  return normalize(p) * (1.0 + elevation * sin(3.14159265 * t));
}

float softPoint(vec2 coord, float coreSize) {
  float d = length(coord - 0.5);
  if (d > 0.5) return 0.0;
  float core = smoothstep(coreSize, 0.0, d);
  float glow = smoothstep(0.5, 0.02, d) * 0.45;
  return core + glow;
}
`;
