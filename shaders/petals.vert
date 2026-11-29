// GPU instanced petals: all motion is computed here from time + per-instance seeds.
// No CPU per-frame work → thousands of petals on mid-range phones.
attribute vec4 aSeed;        // x,y,z random 0..1, w = colour pick
uniform float uTime; uniform vec3 uBox; uniform float uSpeed; uniform float uSwirl; uniform float uSize;
varying float vPick; varying vec2 vUv; varying float vLight;
mat3 rot(vec3 a){
  float cx=cos(a.x),sx=sin(a.x),cy=cos(a.y),sy=sin(a.y),cz=cos(a.z),sz=sin(a.z);
  return mat3(cy*cz, cy*sz, -sy,  sx*sy*cz-cx*sz, sx*sy*sz+cx*cz, sx*cy,  cx*sy*cz+sx*sz, cx*sy*sz-sx*cz, cx*cy);
}
void main(){
  vUv = uv; vPick = aSeed.w;
  float fall = uSpeed * (0.6 + aSeed.y * 0.8);
  float y = mod(aSeed.y * uBox.y - uTime * fall, uBox.y) - uBox.y * 0.5;
  float sway = sin(uTime * (0.8 + aSeed.x) + aSeed.z * 6.28) * uSwirl;
  vec3 offset = vec3((aSeed.x - 0.5) * uBox.x + sway, y, (aSeed.z - 0.5) * uBox.z + cos(uTime * 0.7 + aSeed.x * 6.28) * uSwirl * 0.5);
  mat3 r = rot(vec3(uTime * (1.0 + aSeed.x * 2.0), uTime * (0.5 + aSeed.z), aSeed.y * 6.28));
  vec3 p = r * (position * uSize * (0.7 + aSeed.z * 0.6));
  // curl petal slightly
  p.z += (uv.x - 0.5) * (uv.x - 0.5) * 0.4 * uSize;
  vLight = 0.55 + 0.45 * abs((r * vec3(0.0, 0.0, 1.0)).y);
  vec4 mv = modelViewMatrix * vec4(offset + p, 1.0);
  gl_Position = projectionMatrix * mv;
}
