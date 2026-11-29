// Render-to-texture scene transitions (used by components/canvas/TransitionEffect.ts).
// tPrev = outgoing scene rendered to an FBO; inputColor = incoming scene.
// uKind: 0 ember burn, 1 silk curtain wipe, 2 ink bleed, 3 fort-gate portal, 4 particle dissolve, 5 fade
#include <noise>
uniform sampler2D tPrev;
uniform float uMix; uniform int uKind; uniform float uTime; uniform float uAspect; uniform float uActive;

float sdArch(vec2 p, float s){
  // pointed Maratha gateway arch: rectangle + two offset circles (ogee-ish)
  p /= s;
  float body = max(abs(p.x) - 0.5, -p.y - 0.9);
  body = max(body, p.y - 0.15);
  float l = length(p - vec2(0.18, 0.15)) - 0.68;
  float r = length(p - vec2(-0.18, 0.15)) - 0.68;
  float top = max(max(l, r), -p.y + 0.15);
  return min(body, top) * s;
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  if (uActive < 0.5) { outputColor = inputColor; return; }
  vec4 prev = texture2D(tPrev, uv);
  vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
  float m; float w = 0.06; vec3 edgeCol = vec3(1.0, 0.55, 0.15) * 6.0;

  if (uKind == 0) {            // ember burn
    m = fbm(vec3(uv * 3.0, 0.5)) * 0.5 + 0.5;
    w = 0.05;
  } else if (uKind == 1) {     // silk wipe (falls from top with a wavy hem)
    m = 1.0 - uv.y + sin(uv.x * 9.0 + uTime) * 0.03 + sin(uv.x * 23.0) * 0.01;
    w = 0.03; edgeCol = vec3(1.0, 0.85, 0.5) * 2.5;
  } else if (uKind == 2) {     // ink bleed from centre
    m = length(p) * 0.9 + fbm(vec3(p * 4.0, uTime * 0.05)) * 0.25;
    w = 0.04; edgeCol = vec3(0.05, 0.02, 0.01);
  } else if (uKind == 3) {     // portal through the gate arch
    float d = sdArch(p + vec2(0.0, 0.1), 0.05 + uMix * 2.4);
    m = d > 0.0 ? 0.5 + d : 0.0; // inside the arch → incoming
    m = clamp(m, 0.0, 1.0);
    float rim = smoothstep(0.02, 0.0, abs(d));
    vec3 col = mix(inputColor.rgb, prev.rgb, step(0.0, d)) + vec3(1.0, 0.7, 0.3) * rim * 4.0;
    outputColor = vec4(col, 1.0);
    return;
  } else if (uKind == 4) {     // particle dissolve: hashed cells with a gold spark edge
    vec2 cell = floor(uv * vec2(uAspect, 1.0) * 70.0);
    m = hash12(cell) * 0.7 + (1.0 - uv.x) * 0.3;
    w = 0.03; edgeCol = vec3(1.0, 0.8, 0.3) * 5.0;
  } else {                     // fade
    outputColor = vec4(mix(prev.rgb, inputColor.rgb, smoothstep(0.0, 1.0, uMix)), 1.0);
    return;
  }

  float thr = uMix * (1.0 + 2.0 * w) - w;
  float reveal = 1.0 - smoothstep(thr - w, thr + w, m);
  float band = smoothstep(w * 1.6, 0.0, abs(m - thr)) * (1.0 - step(0.999, uMix)) * step(0.001, uMix);
  vec3 col = mix(prev.rgb, inputColor.rgb, reveal);
  col = mix(col, edgeCol, band * (uKind == 2 ? 0.9 : 0.6));
  outputColor = vec4(col, 1.0);
}
