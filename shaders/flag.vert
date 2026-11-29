// Bhagwa Jaripatka flag: travelling wave whose amplitude grows from the pole (uv.x = 0).
uniform float uTime; uniform float uWind;
varying vec2 vUv; varying float vShade;
void main(){
  vUv = uv;
  vec3 p = position;
  float fromPole = uv.x;
  float amp = fromPole * fromPole * 0.35 * uWind;
  float w1 = sin(uv.x * 9.0 - uTime * 5.5 + uv.y * 1.5);
  float w2 = sin(uv.x * 17.0 - uTime * 8.0 + uv.y * 3.0) * 0.35;
  p.z += (w1 + w2) * amp;
  p.y += sin(uv.x * 6.0 - uTime * 4.0) * amp * 0.25 - fromPole * 0.08 * (1.0 - uWind * 0.5);
  // analytic slope for fake lighting of folds
  vShade = cos(uv.x * 9.0 - uTime * 5.5 + uv.y * 1.5) * fromPole;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
