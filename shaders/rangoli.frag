// Procedural rangoli for floors: radial symmetric petals, dots and rings in festival colours.
uniform float uTime; uniform float uReveal;
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vViewDir;
void main(){
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p); float a = atan(p.y, p.x);
  float k = 8.0;
  float sector = abs(fract(a * k / 6.2831853) - 0.5) * 2.0;
  vec3 base = vec3(0.12, 0.06, 0.04);
  vec3 col = base;
  float petal = smoothstep(0.02, 0.0, abs(r - (0.35 + 0.18 * (1.0 - sector))) - 0.02);
  float ring1 = smoothstep(0.015, 0.0, abs(r - 0.62));
  float ring2 = smoothstep(0.012, 0.0, abs(r - 0.78));
  float dots = smoothstep(0.03, 0.01, length(vec2(fract(a * 24.0 / 6.2831853) - 0.5, (r - 0.7) * 10.0)));
  float inner = smoothstep(0.2, 0.18, r) * (0.5 + 0.5 * cos(a * 16.0));
  col = mix(col, vec3(1.0, 0.47, 0.13), petal);
  col = mix(col, vec3(0.79, 0.64, 0.15), ring1 + inner);
  col = mix(col, vec3(0.04, 0.36, 0.23), ring2);
  col = mix(col, vec3(0.96, 0.94, 0.89), dots);
  col = mix(col, vec3(0.42, 0.06, 0.1), smoothstep(0.8, 0.82, r) * step(r, 0.95) * step(0.5, sector));
  float mask = smoothstep(uReveal, uReveal - 0.1, r);
  gl_FragColor = vec4(mix(base, col, mask), 1.0);
  #include <colorspace_fragment>
}
