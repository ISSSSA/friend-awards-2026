export const glassVertexShader = `
varying vec3 surfaceNormal;
varying vec3 viewPosition;

void main() {
  vec4 point = modelViewMatrix * vec4(position, 1.0);
  surfaceNormal = normalMatrix * normal;
  viewPosition = point.xyz;
  gl_Position = projectionMatrix * point;
}
`

export const glassFragmentShader = `
varying vec3 surfaceNormal;
varying vec3 viewPosition;

void main() {
  vec3 direction = normalize(surfaceNormal);
  float facing = max(dot(direction, normalize(-viewPosition)), 0.0);
  float rim = pow(1.0 - facing, 3.2);
  float highlight = pow(max(dot(direction, normalize(vec3(-0.53, 0.64, 0.60))), 0.0), 35.0);
  vec3 tint = mix(vec3(0.45, 0.90, 1.0), vec3(1.0), highlight);
  gl_FragColor = vec4(tint, clamp(0.055 + rim * 0.78 + highlight * 0.85, 0.0, 1.0));
}
`
