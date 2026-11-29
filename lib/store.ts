"use client";
import { create } from "zustand";
import { resolveTimeline, type TimelineState } from "./timeline";

export type QualityTier = 0 | 1 | 2 | 3;

interface InviteState {
  entered: boolean;
  loaded: boolean;
  audioOn: boolean;
  tier: QualityTier | null;
  reducedMotion: boolean;
  activeIndex: number;
  /** 0..1 shader warm-up progress (compiling every scene before the guest enters) */
  warm: number;
  setWarm: (v: number) => void;
  setEntered: (v: boolean) => void;
  setLoaded: (v: boolean) => void;
  setAudioOn: (v: boolean) => void;
  setTier: (t: QualityTier) => void;
  setReducedMotion: (v: boolean) => void;
  setActiveIndex: (i: number) => void;
}

export const useInvite = create<InviteState>((set) => ({
  entered: false,
  loaded: false,
  audioOn: false,
  tier: null,
  reducedMotion: false,
  activeIndex: 0,
  warm: 0,
  setWarm: (warm) => set({ warm }),
  setEntered: (entered) => set({ entered }),
  setLoaded: (loaded) => set({ loaded }),
  setAudioOn: (audioOn) => set({ audioOn }),
  setTier: (tier) => set({ tier }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setActiveIndex: (activeIndex) => set({ activeIndex }),
}));

/**
 * Per-frame scroll state lives OUTSIDE React to avoid re-rendering at 60fps.
 * Written by lib/scroll.ts, read inside useFrame via `frame.timeline`.
 */
export const frame: { progress: number; velocity: number; timeline: TimelineState } = {
  progress: 0,
  velocity: 0,
  timeline: resolveTimeline(0),
};

export function setScrollProgress(p: number, velocity = 0) {
  frame.progress = p;
  frame.velocity = velocity;
  frame.timeline = resolveTimeline(p);
  const s = useInvite.getState();
  if (s.activeIndex !== frame.timeline.index) s.setActiveIndex(frame.timeline.index);
}

/** local 0..1 progress of a scene (clamped), usable even when it isn't the active one */
export function sceneT(index: number): number {
  const tl = frame.timeline;
  if (tl.index === index) return tl.t;
  return tl.index > index ? 1 : 0;
}
