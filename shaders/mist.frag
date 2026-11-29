// Volumetric-looking fog sheets: layered scrolling fbm with soft edges.
#include <noise>
uniform float uTime; uniform vec3 uColor; uniform float uOpacity; uniform float uSeed;
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vViewDir;
void main(){
  vec2 uv = vUv;
  float n = fbm(vec3(uv * vec2(3.0, 1.2) + vec2(uTime * 0.02 + uSeed, 0.0), uTime * 0.03 + uSeed));
  n = smoothstep(-0.3, 0.7, n);
  float edge = smoothstep(0.0, 0.25, uv.y) * smoothstep(1.0, 0.55, uv.y) * smoothstep(0.0, 0.15, uv.x) * smoothstep(1.0, 0.85, uv.x);
  gl_FragColor = vec4(uColor, n * edge * uOpacity);
}
