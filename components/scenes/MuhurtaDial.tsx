"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import { BoxGeometry, Group, InstancedMesh, Object3D } from "three";
import type { SceneProps } from "../canvas/StageCanvas";
import { useSceneFrame } from "../canvas/sceneContext";
import { invite } from "@/invite.config";
import { SkyDome } from "../three/SkyDome";
import { makeGold } from "../three/materials";

function Ticks({ radius, count, len, width, mat }: { radius: number; count: number; len: number; width: number; mat: ReturnType<typeof makeGold> }) {
  const ref = useRef<InstancedMesh>(null);
  const geo = useMemo(() => new BoxGeometry(width, len, 0.06), [width, len]);
  useLayoutEffect(() => {
    const o = new Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      o.position.set(Math.sin(a) * radius, Math.cos(a) * radius, 0);
      o.rotation.set(0, 0, -a);
      const major = i % Math.max(1, Math.round(count / 12)) === 0;
      o.scale.set(1, major ? 1.8 : 1, 1);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [radius, count]);
  return <instancedMesh ref={ref} args={[geo, mat, count]} />;
}

/** Scene 7 — astronomical/sundial gold dial. Rings turn to the real time remaining. */
export function MuhurtaDial({ index }: SceneProps) {
  const gold = useMemo(() => makeGold({ intensity: 1.4 }), []);
  const goldDim = useMemo(() => makeGold({ intensity: 0.8 }), []);
  const days = useRef<Group>(null), hours = useRef<Group>(null), mins = useRef<Group>(null), whole = useRef<Group>(null);
  const target = useMemo(() => new Date(invite.muhurta.start).getTime(), []);

  useSceneFrame(index, (t, s) => {
    const left = Math.max(0, target - Date.now()) / 1000;
    const d = left / 86400, h = (left % 86400) / 3600, m = (left % 3600) / 60;
    if (days.current) days.current.rotation.z = (d / 365) * Math.PI * 2;
    if (hours.current) hours.current.rotation.z = -(h / 24) * Math.PI * 2;
    if (mins.current) mins.current.rotation.z = (m / 60) * Math.PI * 2;
    if (whole.current) whole.current.rotation.z = (1 - t) * 0.6;
    gold.uniforms.uTime.value = goldDim.uniforms.uTime.value = s.clock.elapsedTime;
  });

  return (
    <>
      <SkyDome preset="night" />
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 0, 6]} intensity={12} color="#ffd27a" distance={20} />
      <group ref={whole}>
        <group ref={days}>
          <mesh material={gold}><torusGeometry args={[4.2, 0.08, 12, 120]} /></mesh>
          <mesh material={goldDim}><torusGeometry args={[3.7, 0.03, 8, 120]} /></mesh>
          {/* 27 nakshatra ticks */}
          <Ticks radius={3.95} count={27} len={0.32} width={0.05} mat={gold} />
        </group>
        <group ref={hours}>
          <mesh material={gold}><torusGeometry args={[3.0, 0.06, 12, 100]} /></mesh>
          <Ticks radius={2.75} count={24} len={0.28} width={0.04} mat={gold} />
        </group>
        <group ref={mins}>
          <mesh material={goldDim}><torusGeometry args={[2.0, 0.05, 10, 80]} /></mesh>
          <Ticks radius={1.8} count={60} len={0.16} width={0.025} mat={goldDim} />
        </group>
        {/* sun centre & gnomon */}
        <mesh material={gold}><circleGeometry args={[0.9, 48]} /></mesh>
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} material={gold} rotation={[0, 0, (i / 16) * Math.PI * 2]} position={[0, 0, -0.01]}>
            <coneGeometry args={[0.12, 1.5, 3]} />
          </mesh>
        ))}
        <mesh material={gold} position={[0, 0, 0.6]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.08, 1.2, 8]} /></mesh>
      </group>
    </>
  );
}
