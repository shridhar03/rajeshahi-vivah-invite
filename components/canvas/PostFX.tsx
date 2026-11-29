"use client";
import { EffectComposer, Bloom, DepthOfField, GodRays, Vignette, ChromaticAberration, Noise, ToneMapping } from "@react-three/postprocessing";
import { BlendFunction, KernelSize, ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useState } from "react";
import { Vector2, type Mesh } from "three";
import type { QualityProfile } from "@/lib/quality";
import { shared } from "./sceneContext";
import type { TransitionEffect } from "./TransitionEffect";

/**
 * Cinematic post stack. The order matters:
 * transition blend → DOF → god rays → bloom → CA → grain → vignette → ACES tone mapping.
 * Heavier effects are gated by the quality tier.
 */
export function PostFX({ q, transition }: { q: QualityProfile; transition: TransitionEffect }) {
  const [sun, setSun] = useState<Mesh | null>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => setSun(shared.sun));
    return () => cancelAnimationFrame(id);
  }, []);
  const caOffset = useMemo(() => new Vector2(0.0006, 0.0004), []);

  return (
    <EffectComposer multisampling={0} enableNormalPass={false} autoClear={false}>
      <primitive object={transition} />
      {q.dof ? <DepthOfField target={shared.focus} focalLength={0.03} bokehScale={3} worldFocusRange={4} /> : <></>}
      {q.godRays && sun ? (
        <GodRays sun={sun} samples={40} density={0.94} decay={0.92} weight={0.5} exposure={0.45} clampMax={1} kernelSize={KernelSize.SMALL} blur />
      ) : <></>}
      {q.bloom ? <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.85} luminanceSmoothing={0.2} radius={0.7} /> : <></>}
      {q.chromatic ? <ChromaticAberration offset={caOffset} radialModulation modulationOffset={0.35} /> : <></>}
      {q.noise ? <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.18} /> : <></>}
      <Vignette offset={0.28} darkness={0.75} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
