"use client";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { makeMist } from "./materials";

/** Volumetric-looking fog: stacked noise sheets the camera rises through. */
export function Mist({ color = "#ffe2c4", layers = 5, y = 0, spread = 70, opacity = 0.55, zStart = 20, zStep = -14 }: {
  color?: string; layers?: number; y?: number; spread?: number; opacity?: number; zStart?: number; zStep?: number;
}) {
  const mats = useMemo(() => Array.from({ length: layers }, (_, i) => makeMist(color, opacity * (1 - i * 0.08), i * 3.7)), [color, layers, opacity]);
  useFrame((s) => mats.forEach((m) => (m.uniforms.uTime.value = s.clock.elapsedTime)));
  return (
    <group>
      {mats.map((m, i) => (
        <mesh key={i} material={m} position={[0, y + (i % 2) * 1.5, zStart + i * zStep]} renderOrder={5}>
          <planeGeometry args={[spread * 2, 14]} />
        </mesh>
      ))}
    </group>
  );
}
