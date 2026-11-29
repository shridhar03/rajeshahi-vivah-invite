import { AdditiveBlending, Color, DoubleSide, ShaderMaterial, Vector3 } from "three";
import { glsl } from "@/shaders";

const c = (hex: string) => new Color(hex);

export const makeSky = (o: { top: string; horizon: string; bottom: string; sunDir: [number, number, number]; sunColor: string; sunSize?: number; stars?: number }) =>
  new ShaderMaterial({
    ...glsl.sky,
    side: 1, // BackSide
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: c(o.top) }, uHorizon: { value: c(o.horizon) }, uBottom: { value: c(o.bottom) },
      uSunDir: { value: new Vector3(...o.sunDir).normalize() }, uSunColor: { value: c(o.sunColor) },
      uSunSize: { value: o.sunSize ?? 0.004 }, uStars: { value: o.stars ?? 0 }, uTime: { value: 0 },
    },
  });

export const makeGold = (o: { base?: string; pattern?: boolean; intensity?: number } = {}) =>
  new ShaderMaterial({
    ...glsl.goldFoil,
    uniforms: {
      uBase: { value: c(o.base ?? "#C9A227") }, uTime: { value: 0 },
      uPattern: { value: o.pattern ? 1 : 0 }, uIntensity: { value: o.intensity ?? 1.2 },
    },
  });

export const makeFlame = (intensity = 1, scale = 0.25) =>
  new ShaderMaterial({
    ...glsl.flame,
    transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
    uniforms: { uTime: { value: 0 }, uIntensity: { value: intensity }, uScale: { value: scale } },
  });

export const makeMist = (color: string, opacity: number, seed: number) =>
  new ShaderMaterial({
    ...glsl.mist,
    transparent: true, depthWrite: false, side: DoubleSide, fog: false,
    uniforms: { uTime: { value: 0 }, uColor: { value: c(color) }, uOpacity: { value: opacity }, uSeed: { value: seed } },
  });

/** Tick `uTime` on any list of shader materials. */
export function tick(mats: Array<ShaderMaterial | undefined | null>, time: number) {
  for (const m of mats) if (m?.uniforms.uTime) m.uniforms.uTime.value = time;
}
