"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, InstancedMesh, Object3D, SphereGeometry, MeshStandardMaterial } from "three";

/** Marigold garland (toran) hanging in a catenary between two points, with mango-leaf drops. */
export function Toran({ from, to, sag = 0.8, beads = 40, drops = 7 }: { from: [number, number, number]; to: [number, number, number]; sag?: number; beads?: number; drops?: number }) {
  const ref = useRef<InstancedMesh>(null);
  const total = beads + drops * 5;
  const geo = useMemo(() => new SphereGeometry(0.09, 7, 5), []);
  const mat = useMemo(() => new MeshStandardMaterial({ roughness: 0.9 }), []);
  const base = useMemo(() => {
    const pts: [number, number, number, string][] = [];
    for (let i = 0; i < beads; i++) {
      const u = i / (beads - 1);
      const x = from[0] + (to[0] - from[0]) * u, z = from[2] + (to[2] - from[2]) * u;
      const y = from[1] + (to[1] - from[1]) * u - Math.sin(u * Math.PI) * sag;
      pts.push([x, y, z, i % 2 ? "#FF8C1A" : "#FFB300"]);
    }
    for (let d = 0; d < drops; d++) {
      const u = (d + 0.5) / drops;
      const x = from[0] + (to[0] - from[0]) * u, z = from[2] + (to[2] - from[2]) * u;
      const y0 = from[1] + (to[1] - from[1]) * u - Math.sin(u * Math.PI) * sag;
      for (let k = 1; k <= 5; k++) pts.push([x, y0 - k * 0.16, z, k === 5 ? "#2e7d32" : (k % 2 ? "#FFB300" : "#E65100")]);
    }
    return pts;
  }, [from, to, sag, beads, drops]);
  useLayoutEffect(() => {
    const c = new Color();
    base.forEach((p, i) => ref.current!.setColorAt(i, c.set(p[3])));
    ref.current!.instanceColor!.needsUpdate = true;
  }, [base]);
  const o = useMemo(() => new Object3D(), []);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    base.forEach((p, i) => {
      const sway = Math.sin(t * 1.3 + p[0] * 0.8) * 0.04 * (i >= beads ? 2 : 1);
      o.position.set(p[0], p[1], p[2] + sway);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, total]} />;
}
