"use client";
import { useMemo } from "react";
import { BoxGeometry, CylinderGeometry, MeshStandardMaterial } from "three";
import { BhagwaFlag } from "./BhagwaFlag";
import { mulberry32 } from "./noise2d";

/**
 * Procedural Maratha hill fort (placeholder for fort.glb): a basalt hill crowned
 * with curtain walls, round bastions (buruj) with merlons, and the flag at the summit.
 */
export function Fort({ position = [0, 0, -40] as [number, number, number], segments = 48, glory = 0 }) {
  const { hill, wall, bastion, merlon, mats, bastions, merlons } = useMemo(() => {
    const rnd = mulberry32(11);
    const hill = new CylinderGeometry(9, 26, 12, 28, 4);
    const p = hill.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y < 5.9 && y > -5.9) { p.setX(i, p.getX(i) * (0.92 + rnd() * 0.16)); p.setZ(i, p.getZ(i) * (0.92 + rnd() * 0.16)); }
    }
    hill.computeVertexNormals();
    const wall = new BoxGeometry(1, 1, 1);
    const bastion = new CylinderGeometry(1.4, 1.7, 4, 16);
    const merlon = new BoxGeometry(0.35, 0.5, 0.35);
    const mats = {
      basalt: new MeshStandardMaterial({ color: "#3c2622", roughness: 1, flatShading: true }),
      stone: new MeshStandardMaterial({ color: "#6b4a3a", roughness: 0.95, flatShading: true }),
    };
    const R = 9.2;
    const bastions = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return [Math.cos(a) * R, 8, Math.sin(a) * R] as [number, number, number];
    });
    const merlons: [number, number, number][] = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      merlons.push([Math.cos(a) * R, 9.6, Math.sin(a) * R]);
    }
    return { hill, wall, bastion, merlon, mats, bastions, merlons };
  }, []);

  return (
    <group position={position}>
      <mesh geometry={hill} material={mats.basalt} position={[0, 0, 0]} />
      {/* curtain wall ring */}
      {bastions.map((b, i) => {
        const n = bastions[(i + 1) % bastions.length];
        const mx = (b[0] + n[0]) / 2, mz = (b[2] + n[2]) / 2;
        const len = Math.hypot(n[0] - b[0], n[2] - b[2]);
        const ang = Math.atan2(n[2] - b[2], n[0] - b[0]);
        return <mesh key={`w${i}`} geometry={wall} material={mats.stone} position={[mx, 7.8, mz]} rotation={[0, -ang, 0]} scale={[len, 3.2, 0.8]} />;
      })}
      {bastions.map((b, i) => <mesh key={`b${i}`} geometry={bastion} material={mats.stone} position={b} />)}
      {merlons.map((m, i) => <mesh key={`m${i}`} geometry={merlon} material={mats.stone} position={m} />)}
      {/* inner citadel (balekilla) */}
      <mesh material={mats.stone} position={[0, 9.5, -2]}><boxGeometry args={[6, 3.5, 4]} /></mesh>
      <mesh material={mats.stone} position={[0, 12, -2]}><cylinderGeometry args={[1.2, 1.4, 2, 12]} /></mesh>
      <group position={[0, 13, -2]}>
        <BhagwaFlag segments={segments} scale={0.9} glory={glory} />
      </group>
    </group>
  );
}
