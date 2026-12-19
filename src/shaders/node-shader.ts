import { SHARED_GLSL } from "./common.ts";

export const nodeVertexShader = /* glsl */ `
attribute vec3 aColor;
attribute float aSize;
attribute float aPulsePhase;
attribute float aPulseFrequency;
attribute float aIntensity;
attribute vec3 aMotion;
uniform float uTime;
uniform float uPixelRatio;
uniform float uRadius;
varying vec3 vColor;
varying float vPulse;
${SHARED_GLSL}
void main() {
  vec3 animated = motionPosition(position, aMotion, uTime);
  vec3 p = animated * (uRadius + 0.007);
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  float distanceToCamera = max(-mvPosition.z, 0.001);
  vPulse = aIntensity * (0.72 + 0.28 * sin(uTime * aPulseFrequency + aPulsePhase));
  gl_PointSize = aSize * uPixelRatio * (7.5 / distanceToCamera) * (0.85 + 0.15 * vPulse);
  gl_Position = projectionMatrix * mvPosition;
  vColor = aColor;
}
`;

export const nodeFragmentShader = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vPulse;
${SHARED_GLSL}
void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  float intensity = softPoint(gl_PointCoord, 0.1);
  gl_FragColor = vec4(vColor * vPulse * intensity * 1.55, intensity * vPulse * 0.95);
}
`;
