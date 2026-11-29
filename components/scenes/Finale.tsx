"use client";
import type { SceneProps } from "../canvas/StageCanvas";
import { useSceneFrame } from "../canvas/sceneContext";
import { SkyDome } from "../three/SkyDome";
import { Sahyadri } from "../three/Sahyadri";
import { Fort } from "../three/Fort";
import { Fireworks } from "../three/Fireworks";
import { Petals } from "../three/Petals";
import { useCue } from "./useCue";

/** Scene 10 — fireworks over the fort at dusk, petals rain, the Bhagwa flag in full glory. */
export function Finale({ index, q }: SceneProps) {
  const crescendo = useCue(0.15, "crescendo");
  useSceneFrame(index, (t) => crescendo(t));
  return (
    <>
      <SkyDome preset="dusk" />
      <hemisphereLight args={["#ff9ab0", "#1a0a20", 0.7]} />
      <directionalLight position={[30, 8, -60]} intensity={1.6} color="#ff8a6a" />
      <Sahyadri tint="#1e0f24" hazeTo="#a0506a" layers={4} seed={9} />
      <Fort position={[0, 0, -40]} segments={q.segments} glory={1} />
      <Fireworks count={q.fireworks} bursts={12} />
      <Petals count={Math.round(q.petals * 0.6)} palette="marigold" speed={1.4} swirl={1.2} size={0.16} box={[30, 24, 30]} position={[0, 10, 20]} />
      <Petals count={Math.round(q.petals * 0.3)} palette="rose" speed={1.2} swirl={1.0} size={0.14} box={[30, 24, 30]} position={[0, 10, 20]} />
    </>
  );
}
