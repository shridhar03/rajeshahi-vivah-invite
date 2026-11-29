/** Small seeded 2D value-noise (smooth) for CPU-side procedural geometry. */
export function createNoise2D(seed = 1) {
  const perm = new Uint8Array(512);
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const p = Array.from({ length: 256 }, (_, i) => i).sort(() => rnd() - 0.5);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const grad = (h: number) => (h & 1 ? -1 : 1) * (1 + (h & 6) / 6);
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x: number, y: number) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    const xf = x - Math.floor(x), yf = y - Math.floor(y);
    const u = fade(xf), v = fade(yf);
    const aa = grad(perm[X + perm[Y]]) * xf, ba = grad(perm[X + 1 + perm[Y]]) * (xf - 1);
    const ab = grad(perm[X + perm[Y + 1]]) * xf, bb = grad(perm[X + 1 + perm[Y + 1]]) * (xf - 1);
    const l1 = aa + (ba - aa) * u, l2 = ab + (bb - ab) * u;
    return (l1 + (l2 - l1) * v) * 0.9;
  };
}

export function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
