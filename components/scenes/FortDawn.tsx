"use client";
import { useEffect } from "react";
import { Vector3 } from "three";
import type { SceneProps } from "../canvas/StageCanvas";
import { shared } from "../canvas/sceneContext";
import { SkyDome } from "../three/SkyDome";
import { Sahyadri } from "../three/Sahyadri";
import { Fort } from "../three/Fort";
import { Mist } from "../three/Mist";

/** Scene 1 — camera rises through morning mist over the Sahyadri to the fort; god rays from the rising sun. */
export function FortDawn({ index, q }: SceneProps) {
  useEffect(() => {
    shared.sunPositions.set(index, new Vector3(0, 17, -210));
    return () => { shared.sunPositions.delete(index); };
  }, [index]);
  return (
    <>
      <SkyDome preset="dawn" />
      <hemisphereLight args={["#ffd2a0", "#2a1410", 0.9]} />
      <directionalLight position={[0, 12, -60]} intensity={2.4} color="#ffb070" />
      <directionalLight position={[20, 30, 40]} intensity={0.35} color="#9fb4ff" />
      <Sahyadri tint="#3a2020" hazeTo="#f2a46c" layers={q.segments > 40 ? 6 : 4} />
      <Fort position={[0, 0, -40]} segments={q.segments} />
      <Mist color="#ffe0c0" layers={q.segments > 40 ? 6 : 4} y={2} zStart={24} zStep={-12} opacity={0.28} />
    </>
  );
}
