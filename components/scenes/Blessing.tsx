"use client";
import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import { SRGBColorSpace } from "three";
import type { SceneProps } from "../canvas/StageCanvas";
import { useSceneFrame } from "../canvas/sceneContext";
import { ArchWall } from "../three/Arch";
import { DiyaRow } from "../three/Diya";
import { Petals } from "../three/Petals";
import { invite } from "@/invite.config";
import { asset } from "@/lib/paths";
import { useCue } from "./useCue";

/**
 * Scene 3 — आशीर्वाद. A serene darbar niche with a STILL, painterly, reverent portrait of
 * Chhatrapati Shivaji Maharaj. The portrait is never animated, deformed, dissolved or
 * parallaxed; only the diyas flicker and saffron petals drift slowly in front of it.
 */
export function Blessing({ index, q }: SceneProps) {
  const tex = useTexture(asset(invite.assets.portrait));
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  const bell = useCue(0.12, "bell");
  useSceneFrame(index, (t) => bell(t));

  const sill = useMemo(() => Array.from({ length: 11 }, (_, i) => [-2.5 + i * 0.5, 0.62, -5.2] as [number, number, number]), []);
  const arc = useMemo(() => Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI * (0.15 + 0.7 * (i / 12));
    return [Math.cos(a) * 3.2, 0.02, -3.3 + Math.sin(a) * -1.0 + 1.0] as [number, number, number];
  }), []);

  return (
    <>
      <ambientLight intensity={0.12} color="#ffcf9a" />
      {/* back wall */}
      <mesh position={[0, 4, -7]}>
        <planeGeometry args={[30, 14]} />
        <meshStandardMaterial color="#3a0b10" roughness={0.9} />
      </mesh>
      {/* carved niche frame */}
      <group position={[0, 0, -6.15]}>
        <ArchWall w={3.6} h={5.6} outerW={6.2} outerH={6.8} depth={0.5} color="#7a5a22" emissive="#3a2608" />
      </group>
      {/* the portrait — static plane, unlit so it is never distorted by lighting */}
      <mesh position={[0, 2.75, -6.45]}>
        <planeGeometry args={[3.3, 4.4]} />
        <meshBasicMaterial map={tex} toneMapped={false} color="#e9dcc8" />
      </mesh>
      {/* sill and floor */}
      <mesh position={[0, 0.3, -5.4]}>
        <boxGeometry args={[6.4, 0.6, 1.0]} />
        <meshStandardMaterial color="#4a2410" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#1e0a06" roughness={0.4} metalness={0.2} />
      </mesh>
      {[-4.2, 4.2].map((x) => (
        <mesh key={x} position={[x, 3.5, -5.8]}>
          <cylinderGeometry args={[0.35, 0.45, 7, 16]} />
          <meshStandardMaterial color="#5a3a1a" roughness={0.6} metalness={0.3} />
        </mesh>
      ))}
      <DiyaRow positions={sill} lights={2} />
      <DiyaRow positions={arc} lights={2} />
      <spotLight position={[0, 7, -1]} angle={0.5} penumbra={0.9} intensity={18} color="#ffbf7a" distance={14} />
      <Petals count={Math.round(q.petals * 0.35)} palette="saffron" speed={0.22} swirl={0.4} size={0.1} box={[9, 7, 6]} position={[0, 3.5, -1.5]} opacity={0.95} />
    </>
  );
}
