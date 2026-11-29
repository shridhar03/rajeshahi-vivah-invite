// Stylised river water ripple for the venue map.
#include <noise>
uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow;
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vViewDir;
void main(){
  float n = snoise(vec3(vUv * vec2(4.0, 30.0) + vec2(0.0, -uTime * 0.6), uTime * 0.2));
  float ripple = sin((vUv.y * 80.0) - uTime * 3.0 + n * 3.0) * 0.5 + 0.5;
  vec3 col = mix(uDeep, uShallow, ripple * 0.5 + n * 0.25);
  col += pow(ripple, 18.0) * 0.6;
  gl_FragColor = vec4(col, 0.92);
  #include <colorspace_fragment>
}
