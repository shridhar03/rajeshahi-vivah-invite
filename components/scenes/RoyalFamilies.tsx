"use client";
import { useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { Color, DoubleSide, Group, Mesh, ShaderMaterial } from "three";
import type { SceneProps } from "../canvas/StageCanvas";
import { useSceneFrame } from "../canvas/sceneContext";
import { glsl } from "@/shaders";
import { makeGold } from "../three/materials";
import { GoldDust } from "../three/GoldDust";
import { smooth } from "./useCue";

const SCROLL_H = 3.0;

/** Parchment scroll that unrolls downward with the page-curl vertex shader. */
function ParchmentScroll({ mat, roller }: { mat: ShaderMaterial; roller: React.RefObject<Mesh | null> }) {
  const gold = useMemo(() => makeGold({ intensity: 1.1 }), []);
  return (
    <group>
      <mesh material={gold} position={[0, SCROLL_H / 2 + 0.06, 0.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 2.5, 12]} /></mesh>
      <mesh material={mat}><planeGeometry args={[2.2, SCROLL_H, 8, 80]} /></mesh>
      <mesh ref={roller} material={gold} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 2.5, 14]} /></mesh>
    </group>
  );
}

/** A simple royal throne (gaadi) silhouette: gold frame, maroon cushion, arched back. */
function Throne({ color }: { color: string }) {
  const gold = useMemo(() => makeGold({ intensity: 1.2 }), []);
  return (
    <group>
      <mesh material={gold} position={[0, 0.5, 0]}><boxGeometry args={[1.8, 1, 1.4]} /></mesh>
      <mesh position={[0, 1.05, 0.05]}><boxGeometry args={[1.6, 0.18, 1.2]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
      <mesh material={gold} position={[0, 2.1, -0.6]}><boxGeometry args={[1.8, 2.2, 0.2]} /></mesh>
      <mesh material={gold} position={[0, 3.3, -0.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.9, 0.9, 0.2, 24, 1, false, 0, Math.PI]} /></mesh>
      <mesh position={[0, 2.1, -0.48]}><planeGeometry args={[1.4, 1.8]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
      {[-0.95, 0.95].map((x) => <mesh key={x} material={gold} position={[x, 1.45, 0.55]}><sphereGeometry args={[0.13, 12, 10]} /></mesh>)}
    </group>
  );
}

/** Scene 5 — darbar hall; both families on unrolling parchment scrolls beside their thrones. */
export function RoyalFamilies({ index }: SceneProps) {
  const aspect = useThree((s) => s.size.width / s.size.height);
  const spread = Math.min(1, Math.max(0.5, aspect));
  const rollerL = useRef<Mesh>(null);
  const rollerR = useRef<Mesh>(null);
  const hall = useRef<Group>(null);
  const mats = useMemo(() => [0, 1].map(() => new ShaderMaterial({
    ...glsl.parchment, side: DoubleSide,
    uniforms: { uUnroll: { value: 0 }, uRadius: { value: 0.13 }, uHeight: { value: SCROLL_H }, uPaper: { value: new Color("#efdcb4") }, uInk: { value: new Color("#8a6a1a") } },
  })), []);

  useSceneFrame(index, (t) => {
    const u = smooth(0.08, 0.45, t);
    mats.forEach((m) => (m.uniforms.uUnroll.value = u));
    const y = SCROLL_H / 2 - u * SCROLL_H;
    [rollerL, rollerR].forEach((r) => r.current && r.current.position.set(0, y, 0.14));
  });

  return (
    <group ref={hall}>
      <ambientLight intensity={0.25} color="#ffd9b0" />
      <spotLight position={[0, 9, 4]} angle={0.8} penumbra={0.8} intensity={30} color="#ffcf8a" distance={22} />
      <pointLight position={[-5, 3, 1]} intensity={5} color="#ff9a5a" distance={10} />
      <pointLight position={[5, 3, 1]} intensity={5} color="#ff9a5a" distance={10} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 30]} />
        <meshStandardMaterial color="#2a0f0a" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0, 5, -9]}>
        <planeGeometry args={[40, 12]} />
        <meshStandardMaterial color="#3a0b10" roughness={0.9} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-12 + i * 3, 3.5, -7.5]}>
          <cylinderGeometry args={[0.3, 0.38, 7, 14]} />
          <meshStandardMaterial color="#6a4a1a" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      <group position={[-4.6 * spread, 0, -4.8]} rotation={[0, 0.35, 0]}><Throne color="#FF7722" /></group>
      <group position={[4.6 * spread, 0, -4.8]} rotation={[0, -0.35, 0]}><Throne color="#0B5D3B" /></group>
      {/* hanging banners */}
      {[[-7.5, "#FF7722"], [7.5, "#0B5D3B"]].map(([x, c]) => (
        <mesh key={x as number} position={[(x as number) * spread, 4.6, -6.8]}>
          <planeGeometry args={[1.4, 4]} />
          <meshStandardMaterial color={c as string} roughness={0.6} side={DoubleSide} />
        </mesh>
      ))}
      <group position={[-2.6 * spread, 2.3, -2]} rotation={[0, 0.12, 0]} scale={spread > 0.7 ? 1 : 0.75}><ParchmentScroll mat={mats[0]} roller={rollerL} /></group>
      <group position={[2.6 * spread, 2.3, -2]} rotation={[0, -0.12, 0]} scale={spread > 0.7 ? 1 : 0.75}><ParchmentScroll mat={mats[1]} roller={rollerR} /></group>
      <GoldDust count={300} box={[16, 6, 10]} center={[0, 3, -2]} />
    </group>
  );
}
