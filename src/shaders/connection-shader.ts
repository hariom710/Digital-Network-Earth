import { SHARED_GLSL } from "./common.ts";

export const connectionVertexShader = /* glsl */ `
attribute vec3 aStart;
attribute vec3 aEnd;
attribute vec3 aMotionA;
attribute vec3 aMotionB;
attribute vec3 aColor;
attribute float aElevation;
attribute float aT;
attribute float aSide;
attribute float aPhase;
uniform float uTime;
uniform float uRadius;
uniform float uThickness;
varying vec3 vColor;
varying float vSide;
varying float vPulse;
${SHARED_GLSL}
void main() {
  vec3 a = motionPosition(aStart, aMotionA, uTime);
  vec3 b = motionPosition(aEnd, aMotionB, uTime);
  vec3 p = arcPoint(a, b, aElevation, aT) * uRadius;
  vec3 nextPoint = arcPoint(a, b, aElevation, min(1.0, aT + 0.01)) * uRadius;
  vec3 previousPoint = arcPoint(a, b, aElevation, max(0.0, aT - 0.01)) * uRadius;
  vec3 tangent = normalize(nextPoint - previousPoint);
  vec3 radial = normalize(p);
  vec3 normal = cross(tangent, radial);
  if (length(normal) < 0.0001) normal = vec3(0.0, 1.0, 0.0);
  vec3 finalPosition = p + normalize(normal) * aSide * uThickness;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPosition, 1.0);
  vColor = aColor;
  vSide = aSide;
  vPulse = 0.55 + 0.45 * sin(uTime * 1.3 + aPhase + aT * 3.14159265);
}
`;

export const connectionFragmentShader = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vSide;
varying float vPulse;
uniform float uOpacity;
void main() {
  float edge = smoothstep(1.0, 0.1, abs(vSide));
  float alpha = edge * (0.35 + 0.65 * vPulse) * uOpacity;
  gl_FragColor = vec4(vColor * alpha, alpha);
}
`;
