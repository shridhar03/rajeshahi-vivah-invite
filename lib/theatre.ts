"use client";
/**
 * Theatre.js camera fly-throughs.
 *
 *  • Production: reads keyframes exported from Theatre Studio (theatre/camera-state.json).
 *    Scenes that were never authored fall back to the splines in lib/cameraPaths.ts.
 *  • Authoring: open the site with `?studio` (dev only). Scroll to a point in a scene,
 *    move the "Camera" object in the studio panel, add keyframes. Export the project
 *    JSON from the studio and save it as theatre/camera-state.json.
 */
import { getProject, types, val, type ISheet, type ISheetObject } from "@theatre/core";
import state from "@/theatre/camera-state.json";
import { SCENES, type SceneId } from "./timeline";
import type { CamPose } from "./cameraPaths";

type CamProps = {
  pos: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  fov: number;
};

const authored = new Set<string>(Object.keys((state as { sheetsById?: Record<string, unknown> }).sheetsById ?? {}));
let studioMode = false;
let project: ReturnType<typeof getProject> | null = null;
const sheets = new Map<SceneId, { sheet: ISheet; cam: ISheetObject<CamProps> }>();

function ensure() {
  if (project) return project;
  project = getProject("Rajeshahi Vivah", Object.keys(state).length ? { state } : undefined);
  return project;
}

export async function initTheatreStudio() {
  if (process.env.NODE_ENV === "production") return;
  if (!new URLSearchParams(location.search).has("studio")) return;
  const studio = (await import("@theatre/studio")).default;
  studio.initialize();
  studioMode = true;
  ensure();
  for (const s of SCENES) obj(s.id);
}

function obj(id: SceneId) {
  let e = sheets.get(id);
  if (e) return e;
  const sheet = ensure().sheet(id);
  const cam = sheet.object("Camera", {
    pos: types.compound({ x: types.number(0), y: types.number(2), z: types.number(10) }),
    target: types.compound({ x: types.number(0), y: types.number(2), z: types.number(0) }),
    fov: types.number(50, { range: [10, 90] }),
  });
  e = { sheet, cam };
  sheets.set(id, e);
  return e;
}

/** Returns true if Theatre supplied the pose for this scene. */
export function theatrePose(id: SceneId, t: number, out: CamPose): boolean {
  if (!studioMode && !authored.has(id)) return false;
  const { sheet, cam } = obj(id);
  const length = val(sheet.sequence.pointer.length) || 10;
  sheet.sequence.position = t * length;
  const v = cam.value;
  out.pos.set(v.pos.x, v.pos.y, v.pos.z);
  out.target.set(v.target.x, v.target.y, v.target.z);
  out.fov = v.fov;
  out.focus.copy(out.target);
  return true;
}
