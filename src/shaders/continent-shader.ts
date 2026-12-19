import { SHARED_GLSL } from "./common.ts";

export const continentVertexShader = /* glsl */ `
attribute vec3 aColor;
attribute float aSize;
attribute float aPhase;
uniform float uTime;
uniform float uPixelRatio;
uniform float uRadius;
uniform float uSizeScale;
varying vec3 vColor;
varying float vTwinkle;
${SHARED_GLSL}
void main() {
  vec3 p = normalize(position) * uRadius;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  float distanceToCamera = max(-mvPosition.z, 0.001);
  gl_PointSize = aSize * uSizeScale * uPixelRatio * (16.0 / distanceToCamera);
  gl_Position = projectionMatrix * mvPosition;
  vColor = aColor;
  vTwinkle = 0.86 + 0.14 * sin(uTime * 1.1 + aPhase);
}
`;

export const continentFragmentShader = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vTwinkle;
uniform float uOpacity;
${SHARED_GLSL}
void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  float intensity = softPoint(gl_PointCoord, 0.16);
  gl_FragColor = vec4(vColor * vTwinkle * intensity * 1.25, intensity * uOpacity);
}
`;
