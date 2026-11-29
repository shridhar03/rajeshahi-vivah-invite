varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  if (a * vAlpha < 0.01) discard;
  gl_FragColor = vec4(vColor * a, a * vAlpha);
}
