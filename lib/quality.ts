"use client";
import type { QualityTier } from "./store";

export interface QualityProfile {
  dpr: [number, number];
  petals: number;
  fireworks: number;
  bloom: boolean;
  godRays: boolean;
  dof: boolean;
  chromatic: boolean;
  noise: boolean;
  segments: number; // cloth/flag tessellation
}

export const PROFILES: Record<Exclude<QualityTier, 0>, QualityProfile> = {
  1: { dpr: [1, 1],   petals: 260,  fireworks: 1200, bloom: true, godRays: false, dof: false, chromatic: false, noise: false, segments: 24 },
  2: { dpr: [1, 1.5], petals: 900,  fireworks: 3000, bloom: true, godRays: true,  dof: false, chromatic: false, noise: true,  segments: 48 },
  3: { dpr: [1, 2],   petals: 2600, fireworks: 7000, bloom: true, godRays: true,  dof: true,  chromatic: true,  noise: true,  segments: 80 },
};

/**
 * Detects GPU class with detect-gpu. Tier 0 → elegant 2D fallback.
 * `?tier=1` in the URL forces a tier (handy for testing on desktop).
 */
export async function detectTier(): Promise<QualityTier> {
  const forced = new URLSearchParams(location.search).get("tier");
  if (forced && /^[0-3]$/.test(forced)) return Number(forced) as QualityTier;

  // WebGL2 is required for the 3D experience.
  const canvas = document.createElement("canvas");
  if (!canvas.getContext("webgl2")) return 0;

  try {
    const { getGPUTier } = await import("detect-gpu");
    const res = await Promise.race([
      getGPUTier({ benchmarksURL: process.env.NEXT_PUBLIC_GPU_BENCHMARKS_URL || undefined }),
      new Promise<null>((r) => setTimeout(() => r(null), 2500)),
    ]);
    if (!res) return 2;
    let tier = Math.max(0, Math.min(3, res.tier)) as QualityTier;
    // Phones get one notch down: mid-range Android must hold 60fps.
    if (res.isMobile && tier > 1) tier = (tier - 1) as QualityTier;
    // Unknown/blocklisted GPUs still get the lightest 3D tier rather than nothing.
    if (tier === 0 && res.type !== "BLOCKLISTED") tier = 1;
    return tier;
  } catch {
    return 2;
  }
}
