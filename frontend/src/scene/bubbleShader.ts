import { glassVertexShader } from './glassShader'

export const bubbleVertexShader = glassVertexShader

export const bubbleFragmentShader = `
varying vec3 surfaceNormal;

void main() {
  vec3 normal = normalize(surfaceNormal);
  float facing = max(normal.z, 0.0);
  float rim = pow(1.0 - facing, 2.45);
  float edge = smoothstep(0.0, 0.26, facing);
  float arc = pow(max(dot(normal, normalize(vec3(-0.49, 0.66, 0.50))), 0.0), 16.0);
  float glint = pow(max(dot(normal, normalize(vec3(-0.47, 0.69, 0.29))), 0.0), 72.0);
  float underside = pow(max(dot(normal, normalize(vec3(0.47, -0.75, 0.33))), 0.0), 11.0);
  float shimmer = 0.5 + 0.5 * sin(normal.x * 2.1 + normal.y * 3.7);
  vec3 color = mix(vec3(0.18, 0.79, 1.0), vec3(0.81, 0.75, 1.0), shimmer * 0.75);
  color = mix(color, vec3(0.91, 1.0, 1.0), max(arc * 0.82, glint));
  float opacity = (0.05 + 0.72 * rim + 0.51 * arc + 0.50 * glint + 0.47 * underside);
  gl_FragColor = vec4(color, clamp(opacity * mix(0.44, 1.0, edge), 0.0, 0.96));
}
`
