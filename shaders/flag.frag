uniform vec3 uColor; uniform vec3 uGold; uniform float uGlory;
varying vec2 vUv; varying float vShade;
void main(){
  // Swallow-tail (double pennant) cut of the Bhagwa Jhenda
  float tail = abs(vUv.y - 0.5) * 2.0;
  float notch = 1.0 - (1.0 - tail) * 0.28;
  if (vUv.x > notch) discard;
  vec3 col = uColor * (0.78 + 0.32 * vShade);
  // gold jari edge
  float edge = 1.0 - smoothstep(0.0, 0.035, min(min(vUv.y, 1.0 - vUv.y), abs(vUv.x - notch)));
  col = mix(col, uGold * 1.4, edge * 0.85);
  // silk sheen
  col += vec3(1.0, 0.6, 0.3) * pow(max(vShade, 0.0), 6.0) * 0.35;
  col *= 1.0 + uGlory * 0.6;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
