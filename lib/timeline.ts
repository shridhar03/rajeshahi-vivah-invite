/**
 * The scene timeline. Units are "screens" (1 = one viewport height of scroll).
 * DOM overlay sections use the same lengths, so scroll position and 3D stay in sync.
 */
export type TransitionKind = "ember" | "silk" | "ink" | "portal" | "particles" | "fade";

export interface SceneDef {
  id: SceneId;
  /** length in screens */
  length: number;
  /** transition used when LEAVING this scene into the next */
  exit: TransitionKind;
  fog: { color: string; near: number; far: number };
}

export type SceneId =
  | "fort" | "gate" | "blessing" | "couple" | "families"
  | "events" | "muhurta" | "venue" | "rsvp" | "finale";

export const SCENES: SceneDef[] = [
  { id: "fort",     length: 2.5, exit: "portal",    fog: { color: "#f3b37a", near: 30, far: 260 } },
  { id: "gate",     length: 2.0, exit: "ink",       fog: { color: "#4a2414", near: 14, far: 75 } },
  { id: "blessing", length: 2.0, exit: "ember",     fog: { color: "#140604", near: 4,  far: 26 } },
  { id: "couple",   length: 2.5, exit: "silk",      fog: { color: "#1b0508", near: 6,  far: 30 } },
  { id: "families", length: 2.0, exit: "particles", fog: { color: "#1a0a08", near: 8,  far: 45 } },
  { id: "events",   length: 4.5, exit: "particles", fog: { color: "#120a10", near: 8,  far: 60 } },
  { id: "muhurta",  length: 2.0, exit: "ink",       fog: { color: "#07070f", near: 6,  far: 40 } },
  { id: "venue",    length: 2.0, exit: "fade",      fog: { color: "#d9b98a", near: 12, far: 70 } },
  { id: "rsvp",     length: 2.5, exit: "ember",     fog: { color: "#140804", near: 4,  far: 30 } },
  { id: "finale",   length: 2.0, exit: "fade",      fog: { color: "#2a1030", near: 18, far: 140 } },
];

export const TOTAL_SCREENS = SCENES.reduce((a, s) => a + s.length, 0);

/** start offset (screens) of each scene */
export const SCENE_STARTS = SCENES.reduce<number[]>((acc, s, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].length);
  return acc;
}, []);

export interface TimelineState {
  /** 0..1 over the whole document */
  progress: number;
  index: number;
  /** 0..1 inside the current scene */
  t: number;
  /** active transition, or null */
  transition: null | { from: number; to: number; mix: number; kind: TransitionKind };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * Maps document progress to scenes so the 3D stays locked to the DOM sections:
 * each section is `length` screens tall with a sticky stage, so its text is pinned for
 * (length − 1) screens (the scene "hold", t = 0→1), then scrolls away during the last
 * screen while the next section scrolls in. That last screen is the shader transition.
 */
export function resolveTimeline(progress: number): TimelineState {
  const p = clamp01(progress);
  const s = p * (TOTAL_SCREENS - 1); // max scroll = total height − one viewport
  for (let i = 0; i < SCENES.length; i++) {
    const start = SCENE_STARTS[i];
    const holdEnd = start + SCENES[i].length - 1;
    const isLast = i === SCENES.length - 1;
    if (s <= holdEnd || isLast) {
      return { progress: p, index: i, t: clamp01((s - start) / Math.max(1e-3, SCENES[i].length - 1)), transition: null };
    }
    if (s < start + SCENES[i].length) {
      const mix = clamp01(s - holdEnd);
      return { progress: p, index: i + 1, t: 0, transition: { from: i, to: i + 1, mix, kind: SCENES[i].exit } };
    }
  }
  return { progress: p, index: SCENES.length - 1, t: 1, transition: null };
}

export function sceneIndex(id: SceneId) {
  return SCENES.findIndex((s) => s.id === id);
}

export const TRANSITION_CODES: Record<TransitionKind, number> = {
  ember: 0, silk: 1, ink: 2, portal: 3, particles: 4, fade: 5,
};
