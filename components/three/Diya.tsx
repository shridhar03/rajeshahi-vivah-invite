"use client";
import { useMemo } from "react";
import { LatheGeometry, Vector2 } from "three";
import { Flames } from "./Flames";

/** A row/arc of clay diyas with flames and warm point lights (lights capped for mobile). */
export function DiyaRow({ positions, lights = 3 }: { positions: [number, number, number][]; lights?: number }) {
  const geo = useMemo(() => {
    const pts = [new Vector2(0, 0), new Vector2(0.12, 0.01), new Vector2(0.2, 0.06), new Vector2(0.22, 0.1), new Vector2(0.18, 0.09), new Vector2(0.05, 0.07)];
    return new LatheGeometry(pts, 18);
  }, []);
  const flames = useMemo(() => positions.map((p) => [p[0], p[1] + 0.1, p[2]] as [number, number, number]), [positions]);
  const lightIdx = useMemo(() => {
    const step = Math.max(1, Math.floor(positions.length / lights));
    return positions.filter((_, i) => i % step === Math.floor(step / 2)).slice(0, lights);
  }, [positions, lights]);
  return (
    <group>
      {positions.map((p, i) => (
        <mesh key={i} geometry={geo} position={p}>
          <meshStandardMaterial color="#8a3b1c" roughness={0.85} />
        </mesh>
      ))}
      <Flames positions={flames} scale={0.12} intensity={1.1} />
      {lightIdx.map((p, i) => (
        <pointLight key={i} position={[p[0], p[1] + 0.35, p[2]]} color="#ff9a3c" intensity={4} distance={6} decay={2} />
      ))}
    </group>
  );
}
