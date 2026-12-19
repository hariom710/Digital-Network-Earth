import { SHARED_GLSL } from "./common.ts";

export const transmissionVertexShader = /* glsl */ `
attribute vec3 aStart;
attribute vec3 aEnd;
attribute vec3 aMotionA;
attribute vec3 aMotionB;
attribute vec3 aColor;
attribute float aElevation;
attribute float aSpeed;
attribute float aPhase;
attribute float aTrail;
attribute float aTrailCount;
attribute float aSize;
uniform float uTime;
uniform float uPixelRatio;
uniform float uRadius;
uniform float uSpeedScale;
varying vec3 vColor;
varying float vAlpha;
${SHARED_GLSL}
void main() {
  vec3 a = motionPosition(aStart, aMotionA, uTime);
  vec3 b = motionPosition(aEnd, aMotionB, uTime);
  float t = fract(uTime * aSpeed * uSpeedScale + aPhase - aTrail * 0.012);
  vec3 p = arcPoint(a, b, aElevation, t) * (uRadius + 0.004);
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  float distanceToCamera = max(-mvPosition.z, 0.001);
  float fade = 1.0 - (aTrail / max(1.0, aTrailCount));
  vAlpha = fade * fade;
  gl_PointSize = aSize * vAlpha * uPixelRatio * (7.0 / distanceToCamera);
  gl_Position = projectionMatrix * mvPosition;
  vColor = aColor;
}
`;

export const transmissionFragmentShader = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha;
${SHARED_GLSL}
void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  float intensity = softPoint(gl_PointCoord, 0.06);
  gl_FragColor = vec4(vColor * intensity * 1.5, intensity * vAlpha * 0.95);
}
`;
