"use client";
import { useMemo } from "react";
import type { SceneProps } from "../canvas/StageCanvas";
import { ArchWall } from "../three/Arch";
import { DiyaRow } from "../three/Diya";
import { GoldDust } from "../three/GoldDust";

/** Scene 9 — a quiet candle-lit chamber behind the parchment RSVP form. */
export function RsvpChamber(_: SceneProps) {
  const arc = useMemo(() => Array.from({ length: 15 }, (_, i) => {
    const a = Math.PI * (i / 14);
    return [Math.cos(a) * 3.5, 0.02, -1.5 - Math.sin(a) * 1.5] as [number, number, number];
  }), []);
  return (
    <>
      <ambientLight intensity={0.15} color="#ffcf9a" />
      <mesh position={[0, 3, -5]}><planeGeometry args={[20, 10]} /><meshStandardMaterial color="#2a0a0a" roughness={0.9} /></mesh>
      <group position={[0, 0, -4.6]}><ArchWall w={4} h={5.5} outerW={9} outerH={7} depth={0.4} color="#5a3a1a" /></group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#1a0806" roughness={0.4} metalness={0.3} /></mesh>
      <DiyaRow positions={arc} lights={3} />
      <GoldDust count={350} box={[10, 5, 6]} center={[0, 2.2, -1]} />
    </>
  );
}
