"use client";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial } from "three";
import { glsl } from "@/shaders";

/** GPU fireworks over the fort: bursts of sparks, simulated analytically in the vertex shader. */
export function Fireworks({ count = 3000, bursts = 10, intensity = 1 }: { count?: number; bursts?: number; intensity?: number }) {
  const { geo, mat } = useMemo(() => {
    const geo = new BufferGeometry();
    const spark = new Float32Array(count * 4);
    const rand = new Float32Array(count);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u);
      spark.set([r * Math.cos(th), u, r * Math.sin(th), i % bursts], i * 4);
      rand[i] = Math.random();
    }
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("aSpark", new BufferAttribute(spark, 4));
    geo.setAttribute("aRand", new BufferAttribute(rand, 1));
    const mat = new ShaderMaterial({
      ...glsl.fireworks, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
      uniforms: { uTime: { value: 0 }, uBursts: { value: bursts }, uSize: { value: 6 }, uIntensity: { value: intensity } },
    });
    return { geo, mat };
  }, [count, bursts, intensity]);
  useFrame((s) => { mat.uniforms.uTime.value = s.clock.elapsedTime; });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}
