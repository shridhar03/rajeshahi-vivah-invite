"use client";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { makeSky } from "./materials";

export type SkyPreset = "dawn" | "dusk" | "night" | "interior";

const PRESETS = {
  dawn:  { top: "#3b5c8f", horizon: "#ffb36b", bottom: "#5a2a1a", sunDir: [0, 0.08, -1] as [number, number, number], sunColor: "#ffcf8a", sunSize: 0.0035 },
  dusk:  { top: "#1b1340", horizon: "#e0607a", bottom: "#2a1020", sunDir: [0.3, -0.02, -1] as [number, number, number], sunColor: "#ff9a6a", sunSize: 0.003, stars: 0.6 },
  night: { top: "#03030b", horizon: "#1a1030", bottom: "#05030a", sunDir: [0, -1, 0] as [number, number, number], sunColor: "#000000", stars: 1 },
  interior: { top: "#120604", horizon: "#2a0e08", bottom: "#0b0302", sunDir: [0, -1, 0] as [number, number, number], sunColor: "#000000" },
};

export function SkyDome({ preset = "dawn", radius = 400 }: { preset?: SkyPreset; radius?: number }) {
  const mat = useMemo(() => makeSky(PRESETS[preset]), [preset]);
  useFrame((s) => { mat.uniforms.uTime.value = s.clock.elapsedTime; });
  return (
    <mesh material={mat} frustumCulled={false} renderOrder={-10}>
      <sphereGeometry args={[radius, 32, 16]} />
    </mesh>
  );
}
