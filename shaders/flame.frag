uniform float uTime; uniform float uIntensity;
varying vec2 vUv; varying float vSeed;
void main(){
  vec2 p = vUv * 2.0 - 1.0;
  p.y += 0.45;
  // teardrop
  float w = mix(0.55, 0.02, clamp((p.y + 0.1) / 1.4, 0.0, 1.0));
  float d = length(vec2(p.x / max(w, 0.001), (p.y - 0.15) * 0.9));
  float core = smoothstep(1.0, 0.0, d);
  if (core <= 0.001) discard;
  vec3 col = mix(vec3(1.0, 0.25, 0.02), vec3(1.0, 0.75, 0.25), core);
  col = mix(col, vec3(1.0, 0.97, 0.85), smoothstep(0.55, 1.0, core));
  float blue = smoothstep(0.2, 0.0, vUv.y) * 0.6;
  col = mix(col, vec3(0.3, 0.4, 1.0), blue * core);
  gl_FragColor = vec4(col * uIntensity * (2.0 + core * 4.0), core);
}
