#include <noise>
uniform vec3 uPaper; uniform vec3 uInk;
varying vec2 vUv; varying float vShade;
void main(){
  float n = fbm(vec3(vUv * 6.0, 1.0)) * 0.5 + 0.5;
  vec3 col = uPaper * (0.85 + 0.2 * n);
  float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  col *= mix(0.6, 1.0, smoothstep(0.0, 0.08, edge));
  // ruled gold frame
  float f = abs(edge - 0.05);
  col = mix(uInk, col, smoothstep(0.0, 0.004, f));
  gl_FragColor = vec4(col * vShade, 1.0);
  #include <colorspace_fragment>
}
