// Billboarded diya/torch flame. Instanced; per-instance seed in aSeed.
attribute float aSeed;
uniform float uTime; uniform float uScale;
varying vec2 vUv; varying float vSeed;
void main(){
  vUv = uv; vSeed = aSeed;
  vec4 center = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec2 q = position.xy;
  float flick = 1.0 + 0.12 * sin(uTime * 13.0 + aSeed * 31.0) + 0.08 * sin(uTime * 23.0 + aSeed * 7.0);
  q.y *= flick;
  q.x += sin(uTime * 6.0 + aSeed * 11.0) * 0.08 * uv.y;
  center.xy += q * uScale;
  gl_Position = projectionMatrix * center;
}
