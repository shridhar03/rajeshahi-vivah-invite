"use client";
import { useMemo } from "react";
import { Color, MeshStandardMaterial, PlaneGeometry } from "three";
import { createNoise2D } from "./noise2d";

/**
 * Layered Sahyadri ridges: a few displaced strips receding into haze.
 * Flat-topped mesas and steep basalt scarps — the Deccan trap silhouette.
 */
export function Sahyadri({ tint = "#4a2a26", hazeTo = "#f0a070", layers = 5, seed = 7 }: { tint?: string; hazeTo?: string; layers?: number; seed?: number }) {
  const meshes = useMemo(() => {
    const noise = createNoise2D(seed);
    return Array.from({ length: layers }, (_, li) => {
      const depth = li / (layers - 1);
      const z = -45 - li * 26;
      const width = 260 + li * 60;
      const geo = new PlaneGeometry(width, 60, 220, 1);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const yTop = pos.getY(i) > 0;
        if (!yTop) { pos.setY(i, -20); continue; }
        const n = noise(x * 0.012 + li * 13.1, li) * 0.6 + noise(x * 0.04 + li * 3.3, li + 9) * 0.25 + noise(x * 0.12, li + 21) * 0.08;
        // flatten tops into mesas (characteristic of the Western Ghats)
        const mesa = Math.min(n, 0.32 + li * 0.04);
        const h = 6 + li * 5.5 + mesa * (14 + li * 6);
        pos.setY(i, h);
      }
      geo.computeVertexNormals();
      const col = new Color(tint).lerp(new Color(hazeTo), depth * 0.75);
      const mat = new MeshStandardMaterial({ color: col, roughness: 1, metalness: 0, flatShading: true, fog: true });
      return { geo, mat, z, key: li };
    });
  }, [tint, hazeTo, layers, seed]);

  return (
    <group>
      {meshes.map((m) => (
        <mesh key={m.key} geometry={m.geo} material={m.mat} position={[0, -6, m.z]} />
      ))}
    </group>
  );
}
