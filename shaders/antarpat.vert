// Antarpat silk drop: held by two corners at the top; on uDrop it releases and falls
// with a sagging, rippling cloth motion (procedural cloth: cheap, stable on mobile).
uniform float uTime; uniform float uDrop;
varying vec2 vUv; varying float vFold;
void main(){
  vUv = uv;
  vec3 p = position;
  float sag = (1.0 - uv.y);
  float breeze = sin(uv.x * 8.0 + uTime * 1.6) * 0.05 + sin(uv.y * 5.0 + uTime * 1.1) * 0.04;
  p.z += breeze * (0.3 + sag);
  // drop: the middle falls first, corners last → a soft "U" collapse
  float corner = pow(abs(uv.x - 0.5) * 2.0, 2.0);
  float d = clamp(uDrop * 1.4 - corner * 0.4, 0.0, 1.0);
  float fall = d * d * 9.0;
  p.y -= fall;
  p.z += sin(uv.y * 12.0 + d * 10.0) * d * 0.35 + d * 1.5 * (1.0 - uv.y);
  p.x *= 1.0 - d * 0.25 * (1.0 - corner);
  vFold = sin(uv.x * 8.0 + uTime * 1.6) * 0.5 + sin(uv.y * 12.0 + d * 10.0) * d;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
