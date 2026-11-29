"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, PointsMaterial } from "three";

/** Floating gold dust / fireflies. Cheap Points cloud with a slow drift. */
export function GoldDust({ count = 400, box = [12, 6, 10] as [number, number, number], color = "#FFD27A", size = 0.035, center = [0, 2, 0] as [number, number, number] }) {
  const ref = useRef<Points>(null);
  const geo = useMemo(() => {
    const g = new BufferGeometry();
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) p.set([(Math.random() - 0.5) * box[0], (Math.random() - 0.5) * box[1], (Math.random() - 0.5) * box[2]], i * 3);
    g.setAttribute("position", new BufferAttribute(p, 3));
    return g;
  }, [count, box]);
  const mat = useMemo(() => new PointsMaterial({ color, size, transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false, toneMapped: false }), [color, size]);
  useFrame((s) => {
    if (!ref.current) return;
    ref.current.rotation.y = s.clock.elapsedTime * 0.02;
    ref.current.position.y = center[1] + Math.sin(s.clock.elapsedTime * 0.3) * 0.15;
  });
  return <points ref={ref} geometry={geo} material={mat} position={center} />;
}
