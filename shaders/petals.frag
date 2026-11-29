uniform vec3 uColorA; uniform vec3 uColorB; uniform vec3 uColorC; uniform float uOpacity;
varying float vPick; varying vec2 vUv; varying float vLight;
void main(){
  vec2 p = vUv * 2.0 - 1.0;
  // petal silhouette
  float d = length(vec2(p.x * 1.25, p.y * 0.85 + p.x * p.x * 0.3));
  float a = smoothstep(1.0, 0.85, d);
  if (a < 0.05) discard;
  vec3 col = vPick < 0.45 ? uColorA : (vPick < 0.85 ? uColorB : uColorC);
  col *= vLight * (0.85 + 0.25 * (1.0 - d));
  gl_FragColor = vec4(col, a * uOpacity);
  #include <colorspace_fragment>
}
