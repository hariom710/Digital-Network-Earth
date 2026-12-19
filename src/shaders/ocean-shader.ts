export const oceanVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vViewDirection;
void main() {
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDirection = normalize(-viewPosition.xyz);
  gl_Position = projectionMatrix * viewPosition;
}
`;

export const oceanFragmentShader = /* glsl */ `
precision highp float;
uniform vec3 uOceanColor;
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform float uIllumination;
varying vec3 vNormal;
varying vec3 vViewDirection;
void main() {
  vec3 normal = normalize(vNormal);
  float facing = abs(dot(normal, normalize(vViewDirection)));
  float rim = pow(1.0 - facing, 2.4);
  vec3 lightDirection = normalize(vec3(0.35, 0.7, 0.55));
  float diffuse = 0.5 + 0.5 * max(0.0, dot(normal, lightDirection));
  vec3 color = uOceanColor * (1.0 - uIllumination + uIllumination * diffuse);
  color += uRimColor * rim * uRimStrength;
  gl_FragColor = vec4(color, 1.0);
}
`;
