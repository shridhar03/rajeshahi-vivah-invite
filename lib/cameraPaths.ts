import { CatmullRomCurve3, Vector3, MathUtils } from "three";
import type { SceneId } from "./timeline";

/**
 * Spline camera fly-throughs, one per scene.
 * These are the defaults; anything authored in Theatre.js (`?studio`) overrides them
 * (see lib/theatre.ts and theatre/camera-state.json).
 */
export interface CamKey { t: number; pos: [number, number, number]; target: [number, number, number]; fov: number; focus?: [number, number, number] }

export const CAMERA_KEYS: Record<SceneId, CamKey[]> = {
  fort: [
    { t: 0.0, pos: [0, 0.6, 34], target: [0, 4, -40], fov: 48 },
    { t: 0.45, pos: [2, 7, 10], target: [0, 10, -40], fov: 46 },
    { t: 1.0, pos: [0, 12.5, -16], target: [0, 13, -40], fov: 40 },
  ],
  gate: [
    { t: 0.0, pos: [0, 2.2, 22], target: [0, 4.2, 0], fov: 50 },
    { t: 0.3, pos: [0, 2.0, 11], target: [0, 3.6, 0], fov: 50 },
    { t: 0.6, pos: [0, 1.9, 3], target: [0, 2.2, -10], fov: 55 },
    { t: 1.0, pos: [0, 1.8, -24], target: [0, 1.8, -42], fov: 52 },
  ],
  blessing: [ // slow, steady, reverent dolly only
    { t: 0.0, pos: [0, 2.3, 7.5], target: [0, 2.5, -6], fov: 38, focus: [0, 0.9, -2.5] },
    { t: 0.5, pos: [0, 2.4, 5.0], target: [0, 2.6, -6], fov: 36, focus: [0, 2.6, -6] },
    { t: 1.0, pos: [0, 2.5, 3.2], target: [0, 2.65, -6], fov: 34, focus: [0, 2.6, -6] },
  ],
  couple: [ // dolly-zoom on the reveal (camera backs off while FOV narrows)
    { t: 0.0, pos: [0, 2.5, 6.5], target: [0, 2.5, 0], fov: 50 },
    { t: 0.35, pos: [0, 2.5, 5.6], target: [0, 2.5, 0], fov: 52 },
    { t: 0.65, pos: [0, 2.5, 9.0], target: [0, 2.5, -1], fov: 33 },
    { t: 1.0, pos: [0, 2.6, 8.0], target: [0, 2.5, -1], fov: 36 },
  ],
  families: [
    { t: 0.0, pos: [-5, 2.6, 7], target: [-2.6, 2.3, -2], fov: 46 },
    { t: 0.5, pos: [0, 3.0, 8.5], target: [0, 2.3, -2], fov: 50 },
    { t: 1.0, pos: [5, 2.6, 7], target: [2.6, 2.3, -2], fov: 46 },
  ],
  events: [
    { t: 0.0, pos: [-6, 2.6, 7], target: [-4, 3, -4], fov: 50 },
    { t: 1.0, pos: [62, 2.6, 7], target: [62, 3, -4], fov: 50 },
  ],
  muhurta: [
    { t: 0.0, pos: [0, 7, 13], target: [0, 0, 0], fov: 50 },
    { t: 0.5, pos: [0, 2, 10.5], target: [0, 0, 0], fov: 48 },
    { t: 1.0, pos: [0, 0.2, 9.5], target: [0, 0, 0], fov: 46 },
  ],
  venue: [
    { t: 0.0, pos: [-24, 22, 24], target: [0, 0, 0], fov: 45 },
    { t: 0.5, pos: [0, 26, 30], target: [0, 0, 0], fov: 45 },
    { t: 1.0, pos: [24, 20, 22], target: [2, 0, -2], fov: 45 },
  ],
  rsvp: [
    { t: 0.0, pos: [0, 1.7, 6.5], target: [0, 1.4, 0], fov: 45 },
    { t: 1.0, pos: [0.4, 1.6, 5.6], target: [0, 1.4, 0], fov: 45 },
  ],
  finale: [
    { t: 0.0, pos: [0, 11, -8], target: [0, 13, -40], fov: 50 },
    { t: 1.0, pos: [0, 5, 42], target: [0, 14, -40], fov: 55 },
  ],
};

interface Compiled { keys: CamKey[]; pos: CatmullRomCurve3; target: CatmullRomCurve3 }
const compiled = new Map<SceneId, Compiled>();

function compile(id: SceneId): Compiled {
  let c = compiled.get(id);
  if (c) return c;
  const keys = CAMERA_KEYS[id];
  const pts = keys.map((k) => new Vector3(...k.pos));
  const tgs = keys.map((k) => new Vector3(...k.target));
  if (pts.length === 2) { pts.splice(1, 0, pts[0].clone().lerp(pts[1], 0.5)); tgs.splice(1, 0, tgs[0].clone().lerp(tgs[1], 0.5)); }
  c = { keys, pos: new CatmullRomCurve3(pts, false, "centripetal"), target: new CatmullRomCurve3(tgs, false, "centripetal") };
  compiled.set(id, c);
  return c;
}

/** map scene t to spline parameter so keyframe times are honoured */
function keyParam(keys: CamKey[], t: number, splinePoints: number) {
  // find segment in key times, map to equal-spaced spline param
  if (keys.length === 2) return t;
  for (let i = 0; i < keys.length - 1; i++) {
    if (t <= keys[i + 1].t) {
      const local = (t - keys[i].t) / Math.max(1e-5, keys[i + 1].t - keys[i].t);
      return (i + local) / (splinePoints - 1);
    }
  }
  return 1;
}

const ease = (x: number) => x * x * (3 - 2 * x);

export interface CamPose { pos: Vector3; target: Vector3; fov: number; focus: Vector3 }

export function cameraPose(id: SceneId, t: number, out: CamPose): CamPose {
  const c = compile(id);
  const te = ease(MathUtils.clamp(t, 0, 1));
  const u = keyParam(c.keys, te, c.pos.points.length);
  c.pos.getPoint(u, out.pos);
  c.target.getPoint(u, out.target);
  // fov & focus: piecewise linear between keys
  const k = c.keys;
  let i = 0;
  while (i < k.length - 2 && te > k[i + 1].t) i++;
  const a = k[i], b = k[i + 1] ?? a;
  const f = MathUtils.clamp((te - a.t) / Math.max(1e-5, b.t - a.t), 0, 1);
  out.fov = MathUtils.lerp(a.fov, b.fov, f);
  if (a.focus && b.focus) out.focus.set(...a.focus).lerp(new Vector3(...b.focus), f);
  else out.focus.copy(out.target);
  return out;
}
