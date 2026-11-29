"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, DoubleSide, InstancedMesh, MeshStandardMaterial, Object3D, ShaderMaterial, SphereGeometry } from "three";
import type { SceneProps } from "../canvas/StageCanvas";
import { useSceneFrame } from "../canvas/sceneContext";
import { glsl } from "@/shaders";
import { makeGold } from "../three/materials";
import { Petals } from "../three/Petals";
import { smooth, useCue } from "./useCue";

/** Mundavalya-style pearl strands hanging from the top of the frame, swaying subtly. */
function PearlStrands({ count = 14, beads = 9, width = 5.6, y = 4.6 }) {
  const ref = useRef<InstancedMesh>(null);
  const geo = useMemo(() => new SphereGeometry(0.05, 8, 6), []);
  const mat = useMemo(() => new MeshStandardMaterial({ color: "#fff6e6", roughness: 0.25, metalness: 0.1, emissive: "#3a3020" }), []);
  const o = useMemo(() => new Object3D(), []);
  const update = (time: number) => {
    let i = 0;
    for (let s = 0; s < count; s++) {
      const x = -width / 2 + (s / (count - 1)) * width;
      const len = beads - Math.round(Math.abs(s - (count - 1) / 2) * 0.6);
      for (let b = 0; b < beads; b++) {
        const sway = Math.sin(time * 1.2 + s * 0.6) * 0.012 * b;
        o.position.set(x + sway, y - b * 0.13, -0.2 + sway * 0.5);
        o.scale.setScalar(b < len ? 1 : 0);
        o.updateMatrix();
        ref.current!.setMatrixAt(i++, o.matrix);
      }
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  };
  useFrame((st) => { if (ref.current?.parent?.parent?.visible !== false) update(st.clock.elapsedTime); });
  return <instancedMesh ref={ref} args={[geo, mat, count * beads]} />;
}

/** Scene 4 — the Antarpat drops (silk cloth) revealing the couple's names in gold foil. */
export function RoyalCouple({ index, q }: SceneProps) {
  const drop = useCue(0.33, "nagara");
  const antarpat = useMemo(() => new ShaderMaterial({
    ...glsl.antarpat, side: DoubleSide, transparent: true,
    uniforms: { uTime: { value: 0 }, uDrop: { value: 0 }, uSilk: { value: new Color("#F8F1E3") }, uBorder: { value: new Color("#FF7722") }, uKumkum: { value: new Color("#B0172F") } },
  }), []);
  const gold = useMemo(() => makeGold({ pattern: true, intensity: 1.3 }), []);
  const goldPlain = useMemo(() => makeGold({ intensity: 1.1 }), []);

  useSceneFrame(index, (t, s) => {
    drop(t);
    antarpat.uniforms.uDrop.value = smooth(0.3, 0.62, t);
    antarpat.uniforms.uTime.value = s.clock.elapsedTime;
    gold.uniforms.uTime.value = s.clock.elapsedTime;
    goldPlain.uniforms.uTime.value = s.clock.elapsedTime;
  });

  const seg = q.segments;
  return (
    <>
      <ambientLight intensity={0.25} color="#ffd9b0" />
      <spotLight position={[0, 8, 6]} angle={0.6} penumbra={0.8} intensity={30} color="#ffd29a" distance={20} />
      <pointLight position={[0, 2.5, 2]} intensity={4} color="#ff9a5a" distance={10} />
      <mesh position={[0, 3, -2.5]}>
        <planeGeometry args={[30, 16]} />
        <meshStandardMaterial color="#2a0509" roughness={0.85} />
      </mesh>
      <group>
        {/* Paithani border frame (gold foil with lotus pattern) */}
        <group position={[0, 2.5, -1]}>
          <mesh material={gold} position={[0, 2.05, 0]}><boxGeometry args={[6.4, 0.42, 0.12]} /></mesh>
          <mesh material={gold} position={[0, -2.05, 0]}><boxGeometry args={[6.4, 0.42, 0.12]} /></mesh>
          <mesh material={gold} position={[-3.0, 0, 0]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[3.7, 0.42, 0.12]} /></mesh>
          <mesh material={gold} position={[3.0, 0, 0]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[3.7, 0.42, 0.12]} /></mesh>
          <mesh material={goldPlain} position={[0, 0, -0.05]}><planeGeometry args={[6.2, 4.3]} /></mesh>
          <mesh position={[0, 0, -0.02]}><planeGeometry args={[5.6, 3.6]} /><meshStandardMaterial color="#4a0912" roughness={0.6} /></mesh>
        </group>
        <PearlStrands />
      </group>
      {/* the Antarpat */}
      <mesh material={antarpat} position={[0, 2.6, 0.6]}>
        <planeGeometry args={[4.8, 3.3, seg, Math.round(seg * 0.7)]} />
      </mesh>
      <Petals count={Math.round(q.petals * 0.12)} palette="rose" speed={0.3} swirl={0.6} size={0.08} box={[12, 8, 3]} position={[0, 4, -1.6]} />
    </>
  );
}
