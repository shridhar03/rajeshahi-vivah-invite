"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { InstancedBufferAttribute, InstancedMesh, Object3D, PlaneGeometry } from "three";
import { makeFlame } from "./materials";

/** Instanced flame billboards for diyas, mashals (torches) and the loader. */
export function Flames({ positions, scale = 0.22, intensity = 1 }: { positions: [number, number, number][]; scale?: number; intensity?: number }) {
  const ref = useRef<InstancedMesh>(null);
  const geo = useMemo(() => {
    const g = new PlaneGeometry(1, 2);
    g.translate(0, 0.8, 0);
    g.setAttribute("aSeed", new InstancedBufferAttribute(new Float32Array(positions.map(() => Math.random())), 1));
    return g;
  }, [positions]);
  const mat = useMemo(() => makeFlame(intensity, scale), [intensity, scale]);
  useLayoutEffect(() => {
    const o = new Object3D();
    positions.forEach((p, i) => { o.position.set(...p); o.updateMatrix(); ref.current!.setMatrixAt(i, o.matrix); });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [positions]);
  useFrame((s) => { mat.uniforms.uTime.value = s.clock.elapsedTime; });
  return <instancedMesh ref={ref} args={[geo, mat, positions.length]} frustumCulled={false} renderOrder={10} />;
}
