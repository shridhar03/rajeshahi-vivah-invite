// Gold-foil shimmer: anisotropic sweep + sparkle + optional Paithani border pattern.
uniform vec3 uBase; uniform float uTime; uniform float uPattern; uniform float uIntensity;
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vViewDir;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
// lotus-petal pattern used for Paithani style borders
float lotus(vec2 uv){
  vec2 g = fract(uv) - 0.5;
  float a = atan(g.y, g.x); float r = length(g);
  float petals = abs(cos(a * 4.0)) * 0.32 + 0.06;
  return smoothstep(petals + 0.02, petals, r) - smoothstep(0.08, 0.06, r) * 0.6;
}
void main(){
  float fres = pow(1.0 - max(dot(normalize(vNormalW), normalize(vViewDir)), 0.0), 2.0);
  float sweep = smoothstep(0.0, 0.1, 0.1 - abs(fract(vUv.x * 0.6 + vUv.y * 0.3 - uTime * 0.12) - 0.5));
  vec2 cell = floor(vUv * vec2(160.0, 90.0));
  float spark = step(0.985, hash(cell + floor(uTime * 3.0))) * 1.5;
  vec3 col = uBase * (0.55 + 0.45 * fres);
  if (uPattern > 0.5) {
    float pat = lotus(vUv * vec2(14.0, 1.0));
    col = mix(col * 0.55, col * 1.25, pat);
  }
  col += uBase * sweep * 1.4 + vec3(1.0, 0.9, 0.6) * spark * 0.4;
  gl_FragColor = vec4(col * uIntensity, 1.0);
  #include <colorspace_fragment>
}
