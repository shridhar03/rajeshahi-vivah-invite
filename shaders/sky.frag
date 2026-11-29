// Sunrise / dusk / night sky with sun disc, warm haze and optional stars.
uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uBottom;
uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSunSize;
uniform float uStars; uniform float uTime;
varying vec3 vDir;
float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uTop, smoothstep(0.0, 0.55, h));
  col = mix(col, uBottom, smoothstep(0.0, -0.25, h));
  float s = max(dot(d, normalize(uSunDir)), 0.0);
  col += uSunColor * pow(s, 8.0) * 0.55;          // wide glow
  col += uSunColor * pow(s, 64.0) * 1.2;          // halo
  col += uSunColor * smoothstep(1.0 - uSunSize, 1.0 - uSunSize * 0.6, s) * 6.0; // disc (HDR → bloom)
  if (uStars > 0.0) {
    vec3 c = floor(d * 380.0);
    float st = step(0.9975, hash(c)) * smoothstep(0.05, 0.4, h);
    st *= 0.6 + 0.4 * sin(uTime * 2.0 + hash(c + 1.0) * 30.0);
    col += vec3(1.0, 0.92, 0.8) * st * uStars * 2.0;
  }
  gl_FragColor = vec4(col, 1.0);
}
