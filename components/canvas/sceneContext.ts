"use client";
import { useFrame, type RootState } from "@react-three/fiber";
import { useRef } from "react";
import { Mesh, Vector3 } from "three";
import { frame, sceneT } from "@/lib/store";

/** Priorities: timeline -3, scene animation -2, director render -1, composer +1 */
export const PRIORITY = { scene: -2, director: -1 } as const;

/**
 * Per-frame hook for a scene. `cb` gets the scene's local progress t (0..1) and
 * runs only while the scene is on screen (active or part of a transition).
 */
export function useSceneFrame(index: number, cb: (t: number, state: RootState, dt: number) => void) {
  const ref = useRef(cb);
  ref.current = cb;
  useFrame((state, dt) => {
    const tl = frame.timeline;
    const onScreen = tl.index === index || tl.transition?.from === index || tl.transition?.to === index;
    if (!onScreen) return;
    ref.current(sceneT(index), state, dt);
  }, PRIORITY.scene);
}

/** Shared mutable objects the postprocessing stack reads. */
export const shared = {
  focus: new Vector3(0, 0, -10),
  sun: null as Mesh | null,
  /** scenes that want the sun (god rays) */
  sunScenes: new Set<number>(),
  sunPositions: new Map<number, Vector3>(),
};
