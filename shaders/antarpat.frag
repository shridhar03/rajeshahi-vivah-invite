// Ivory silk with saffron border and a kumkum lotus-kalash medallion.
uniform vec3 uSilk; uniform vec3 uBorder; uniform vec3 uKumkum; uniform float uDrop;
varying vec2 vUv; varying float vFold;
float sdCircle(vec2 p, float r){ return length(p) - r; }
void main(){
  vec3 col = uSilk * (0.82 + 0.18 * vFold);
  float b = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  col = mix(uBorder, col, smoothstep(0.06, 0.07, b));
  col = mix(uBorder * 1.3, col, smoothstep(0.0, 0.01, abs(b - 0.085)));
  // medallion: 8 petals + kalash dot
  vec2 p = (vUv - vec2(0.5, 0.52)) * vec2(1.6, 1.0);
  float a = atan(p.y, p.x); float r = length(p);
  float petal = abs(cos(a * 4.0)) * 0.12 + 0.03;
  float m = smoothstep(petal + 0.006, petal, r) - smoothstep(petal - 0.01, petal - 0.016, r);
  m = max(m, smoothstep(0.03, 0.025, r));
  col = mix(col, uKumkum, clamp(m, 0.0, 1.0) * 0.9);
  // silk sheen
  col += vec3(1.0, 0.95, 0.85) * pow(max(vFold, 0.0), 5.0) * 0.25;
  gl_FragColor = vec4(col, 1.0 - smoothstep(0.85, 1.0, uDrop));
  #include <colorspace_fragment>
}
