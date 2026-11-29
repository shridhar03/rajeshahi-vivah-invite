import { Effect } from "postprocessing";
import { Uniform, Texture } from "three";
import { glsl } from "@/shaders";

/**
 * Custom postprocessing Effect: blends the outgoing scene (rendered to an FBO by the
 * SceneDirector) with the incoming scene using one of six shader transitions.
 */
export class TransitionEffect extends Effect {
  constructor() {
    super("TransitionEffect", glsl.transition.fragmentShader, {
      uniforms: new Map<string, Uniform>([
        ["tPrev", new Uniform(null as Texture | null)],
        ["uMix", new Uniform(0)],
        ["uKind", new Uniform(0)],
        ["uTime", new Uniform(0)],
        ["uAspect", new Uniform(1)],
        ["uActive", new Uniform(0)],
      ]),
    });
  }
  set(prev: Texture | null, mix: number, kind: number, active: boolean) {
    this.uniforms.get("tPrev")!.value = prev;
    this.uniforms.get("uMix")!.value = mix;
    this.uniforms.get("uKind")!.value = kind;
    this.uniforms.get("uActive")!.value = active ? 1 : 0;
  }
  override update(_r: unknown, input: { width: number; height: number }, dt?: number) {
    this.uniforms.get("uTime")!.value += dt ?? 0.016;
    this.uniforms.get("uAspect")!.value = input.width / Math.max(1, input.height);
  }
}
