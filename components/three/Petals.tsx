"use client";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, ShaderMaterial } from "three";
import { glsl } from "@/shaders";

export type PetalPalette = "marigold" | "saffron" | "rose" | "haldi" | "gold";
const PALETTES: Record<PetalPalette, [string, string, string]> = {
  marigold: ["#FF8C1A", "#FFB300", "#E65100"],
  saffron: ["#FF7722", "#FF9944", "#C9A227"],
  rose: ["#B0172F", "#E04060", "#FF7722"],
  haldi: ["#F2B705", "#FFD54F", "#E8A400"],
  gold: ["#FFD27A", "#C9A227", "#FFF1C1"],
};

/** GPU-instanced petals; positions are computed entirely in the vertex shader. */
export function Petals({ count, box = [20, 14, 14], speed = 0.6, swirl = 0.8, size = 0.12, palette = "marigold", opacity = 1, position = [0, 0, 0] as [number, number, number] }: {
  count: number; box?: [number, number, number]; speed?: number; swirl?: number; size?: number; palette?: PetalPalette; opacity?: number; position?: [number, number, number];
}) {
  const { geo, mat } = useMemo(() => {
    const base = new PlaneGeometry(1, 1.4, 2, 2);
    const geo = new InstancedBufferGeometry();
    geo.index = base.index;
    geo.attributes.position = base.attributes.position;
    geo.attributes.uv = base.attributes.uv;
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    geo.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 4));
    geo.instanceCount = count;
    const [a, b, c] = PALETTES[palette];
    const mat = new ShaderMaterial({
      ...glsl.petals, transparent: true, side: DoubleSide, depthWrite: false,
      uniforms: {
        uTime: { value: 0 }, uBox: { value: box }, uSpeed: { value: speed }, uSwirl: { value: swirl }, uSize: { value: size },
        uColorA: { value: new Color(a) }, uColorB: { value: new Color(b) }, uColorC: { value: new Color(c) }, uOpacity: { value: opacity },
      },
    });
    return { geo, mat };
  }, [count, box, speed, swirl, size, palette, opacity]);
  useFrame((s) => { mat.uniforms.uTime.value = s.clock.elapsedTime; });
  return <mesh geometry={geo} material={mat} position={position} frustumCulled={false} renderOrder={8} />;
}
