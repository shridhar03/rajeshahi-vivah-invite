"use client";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, DoubleSide, ShaderMaterial } from "three";
import { glsl } from "@/shaders";

/** Bhagwa Jaripatka on a pole with the cloth-wave shader. `glory` brightens it for the finale. */
export function BhagwaFlag({ segments = 48, scale = 1, glory = 0, wind = 1 }: { segments?: number; scale?: number; glory?: number; wind?: number }) {
  const mat = useMemo(
    () => new ShaderMaterial({
      ...glsl.flag, side: DoubleSide,
      uniforms: { uTime: { value: 0 }, uWind: { value: wind }, uColor: { value: new Color("#FF7722") }, uGold: { value: new Color("#C9A227") }, uGlory: { value: glory } },
    }),
    [wind, glory],
  );
  useFrame((s) => { mat.uniforms.uTime.value = s.clock.elapsedTime; });
  return (
    <group scale={scale}>
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 6, 8]} />
        <meshStandardMaterial color="#3a2414" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[0, 6.1, 0]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial color="#C9A227" metalness={1} roughness={0.25} emissive="#5a3a05" />
      </mesh>
      <mesh material={mat} position={[1.6, 5.1, 0]}>
        <planeGeometry args={[3.2, 1.9, segments, Math.max(6, segments / 4)]} />
      </mesh>
    </group>
  );
}
