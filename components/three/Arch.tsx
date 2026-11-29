"use client";
import { useMemo } from "react";
import { ExtrudeGeometry, Path, Shape } from "three";

/**
 * Cusped (multifoil) palace arch, as seen in Maratha wadas and darbar halls.
 * Builds a wall slab with an arched opening.
 */
export function archShape(w = 3, h = 5, outerW = 4.4, outerH = 6.6, cusps = 7) {
  const s = new Shape();
  s.moveTo(-outerW / 2, 0); s.lineTo(outerW / 2, 0); s.lineTo(outerW / 2, outerH); s.lineTo(-outerW / 2, outerH); s.lineTo(-outerW / 2, 0);
  const hole = new Path();
  const spring = h - w / 2;
  hole.moveTo(-w / 2, 0);
  hole.lineTo(-w / 2, spring);
  // scalloped semicircle
  for (let i = 0; i < cusps; i++) {
    const a0 = Math.PI - (i / cusps) * Math.PI;
    const a1 = Math.PI - ((i + 1) / cusps) * Math.PI;
    const am = (a0 + a1) / 2;
    const r = w / 2;
    const cx = Math.cos(am) * r * 0.86, cy = spring + Math.sin(am) * r * 0.86;
    hole.quadraticCurveTo(cx, cy, Math.cos(a1) * r, spring + Math.sin(a1) * r);
  }
  // pointed crown
  hole.lineTo(w / 2, 0);
  hole.lineTo(-w / 2, 0);
  s.holes.push(hole);
  return s;
}

export function ArchWall({ w = 3, h = 5, outerW = 4.4, outerH = 6.6, depth = 0.6, color = "#7a2a1e", emissive = "#000000" }: {
  w?: number; h?: number; outerW?: number; outerH?: number; depth?: number; color?: string; emissive?: string;
}) {
  const geo = useMemo(() => {
    const g = new ExtrudeGeometry(archShape(w, h, outerW, outerH), { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, curveSegments: 6 });
    g.translate(0, 0, -depth / 2);
    return g;
  }, [w, h, outerW, outerH, depth]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={color} roughness={0.8} emissive={emissive} emissiveIntensity={0.3} />
    </mesh>
  );
}
