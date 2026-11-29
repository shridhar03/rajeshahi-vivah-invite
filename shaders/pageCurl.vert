// Parchment scroll unroll: rows above the roll line are flat; rows below are wrapped
// around a cylinder of radius uRadius whose position moves with uUnroll (0 → rolled, 1 → open).
uniform float uUnroll; uniform float uRadius; uniform float uHeight;
varying vec2 vUv; varying float vShade;
void main(){
  vUv = uv;
  vec3 p = position;                    // plane spans y ∈ [ +h/2, -h/2 ]
  float top = uHeight * 0.5;
  float rollY = top - uUnroll * uHeight; // y where the paper meets the roll
  vShade = 1.0;
  if (p.y < rollY) {
    float s = rollY - p.y;               // arc length past the roll line
    float ang = s / uRadius;
    p.y = rollY - sin(ang) * uRadius;
    p.z = (1.0 - cos(ang)) * uRadius;
    vShade = 0.55 + 0.45 * cos(ang);
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
