export const atmosphereVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vViewDirection;
void main() {
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDirection = normalize(-viewPosition.xyz);
  gl_Position = projectionMatrix * viewPosition;
}
`;

export const atmosphereFragmentShader = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform vec3 uSecondaryColor;
uniform float uIntensity;
uniform float uExponent;
uniform float uOpacity;
uniform float uInnerRim;
uniform float uOuterGlow;
varying vec3 vNormal;
varying vec3 vViewDirection;
void main() {
  float facing = abs(dot(normalize(vNormal), normalize(vViewDirection)));
  float fresnel = pow(1.0 - facing, uExponent);
  float inner = pow(1.0 - facing, uExponent * 0.45) * uInnerRim;
  float glow = fresnel * uOuterGlow;
  vec3 color = mix(uSecondaryColor, uColor, clamp(fresnel * 1.3, 0.0, 1.0));
  float alpha = clamp((glow + inner * 0.35) * uIntensity * uOpacity, 0.0, 1.0);
  gl_FragColor = vec4(color * alpha, alpha);
}
`;
