// GPU fireworks: each instance is a spark belonging to a burst. Bursts loop on a period;
// position = burst origin + velocity*t + gravity*t². No CPU simulation.
attribute vec4 aSpark;   // xyz = unit dir, w = burst id (0..N)
attribute float aRand;
uniform float uTime; uniform float uBursts; uniform float uSize; uniform float uIntensity;
varying vec3 vColor; varying float vAlpha;
float h(float n){ return fract(sin(n) * 43758.5453); }
void main(){
  float id = aSpark.w;
  float period = 3.2;
  float offset = h(id * 3.1) * period;
  float t = mod(uTime + offset, period);
  float cycle = floor((uTime + offset) / period);
  float seed = id * 17.0 + cycle * 3.7;
  vec3 origin = vec3((h(seed) - 0.5) * 60.0, 22.0 + h(seed + 1.0) * 14.0, -20.0 - h(seed + 2.0) * 25.0);
  float speed = 9.0 + h(seed + 4.0) * 6.0;
  vec3 pos = origin + aSpark.xyz * speed * (1.0 - exp(-t * 2.2)) * (0.85 + aRand * 0.3);
  pos.y -= 1.6 * t * t;
  float life = 1.0 - smoothstep(0.6, 2.4, t);
  vAlpha = life * step(0.05, t) * uIntensity;
  float pick = h(seed + 7.0);
  vColor = pick < 0.33 ? vec3(1.0, 0.47, 0.13) : (pick < 0.66 ? vec3(1.0, 0.82, 0.35) : vec3(0.3, 0.75, 0.55));
  vColor *= 3.0;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = uSize * (0.6 + aRand) * (30.0 / -mv.z) * life;
  gl_Position = projectionMatrix * mv;
}
