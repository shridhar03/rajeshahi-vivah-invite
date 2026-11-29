"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, Preload, useFBO } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Color, Fog, Group, HalfFloatType, Mesh, NoToneMapping, PerspectiveCamera, Vector3 } from "three";
import { frame, sceneT, useInvite } from "@/lib/store";
import { SCENES, TRANSITION_CODES } from "@/lib/timeline";
import { cameraPose, type CamPose } from "@/lib/cameraPaths";
import { theatrePose } from "@/lib/theatre";
import { PROFILES, type QualityProfile } from "@/lib/quality";
import { PRIORITY, shared } from "./sceneContext";
import { TransitionEffect } from "./TransitionEffect";
import { PostFX } from "./PostFX";
import { FortDawn } from "../scenes/FortDawn";
import { MahaDarwaja } from "../scenes/MahaDarwaja";
import { Blessing } from "../scenes/Blessing";
import { RoyalCouple } from "../scenes/RoyalCouple";
import { RoyalFamilies } from "../scenes/RoyalFamilies";
import { EventsArches } from "../scenes/EventsArches";
import { MuhurtaDial } from "../scenes/MuhurtaDial";
import { VenueMap } from "../scenes/VenueMap";
import { RsvpChamber } from "../scenes/RsvpChamber";
import { Finale } from "../scenes/Finale";

export interface SceneProps { index: number; q: QualityProfile }

const SCENE_COMPONENTS: Array<(p: SceneProps) => ReactNode> = [
  FortDawn, MahaDarwaja, Blessing, RoyalCouple, RoyalFamilies,
  EventsArches, MuhurtaDial, VenueMap, RsvpChamber, Finale,
];

/**
 * Renders the outgoing scene into an FBO during a transition window, then lets the
 * EffectComposer render the incoming scene; TransitionEffect blends the two.
 */
function SceneDirector({ groups, effect }: { groups: React.RefObject<(Group | null)[]>; effect: TransitionEffect }) {
  const { gl, scene, size } = useThree();
  const fbo = useFBO(size.width, size.height, { type: HalfFloatType, samples: 0 });
  const pose = useMemo<CamPose>(() => ({ pos: new Vector3(), target: new Vector3(), fov: 50, focus: new Vector3() }), []);
  const fogColor = useMemo(() => new Color(), []);
  const lastBg = useRef(-1);

  const apply = (i: number, camera: PerspectiveCamera) => {
    const id = SCENES[i].id;
    const t = sceneT(i);
    if (!theatrePose(id, t, pose)) cameraPose(id, t, pose);
    camera.position.copy(pose.pos);
    camera.lookAt(pose.target);
    // Portrait phones: widen the vertical FOV so the horizontal framing survives.
    let fov = pose.fov;
    if (camera.aspect < 1) {
      const k = Math.min(1.65, 0.85 / camera.aspect);
      fov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * Math.max(1, k)) * 180) / Math.PI;
    }
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    shared.focus.copy(pose.focus);
    groups.current.forEach((g, j) => { if (g) g.visible = j === i; });
    const f = SCENES[i].fog;
    if (lastBg.current !== i) {
      fogColor.set(f.color);
      scene.fog = new Fog(fogColor, f.near, f.far);
      scene.background = fogColor.clone();
      lastBg.current = i;
    }
    if (shared.sun) {
      const sp = shared.sunPositions.get(i);
      shared.sun.visible = !!sp;
      if (sp) shared.sun.position.copy(sp);
    }
  };

  useFrame((state) => {
    const camera = state.camera as PerspectiveCamera;
    const tl = frame.timeline;
    if (tl.transition && tl.transition.mix > 0 && tl.transition.mix < 1) {
      const { from, to, mix, kind } = tl.transition;
      apply(from, camera);
      gl.setRenderTarget(fbo);
      gl.clear();
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      lastBg.current = -1;
      apply(to, camera);
      effect.set(fbo.texture, mix, TRANSITION_CODES[kind], true);
    } else {
      const i = tl.transition ? (tl.transition.mix >= 1 ? tl.transition.to : tl.transition.from) : tl.index;
      apply(i, camera);
      effect.set(null, 0, 0, false);
    }
  }, PRIORITY.director);

  return null;
}

/**
 * Warm-up: compile every scene's shaders (one scene per frame) behind the loader,
 * so the first scroll through each transition never hitches. Lives inside <Suspense>
 * so it runs only after textures/models have resolved.
 */
function WarmUp({ groups }: { groups: React.RefObject<(Group | null)[]> }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let i = 0;
    let raf = 0;
    const step = () => {
      if (i >= SCENES.length) { useInvite.getState().setWarm(1); return; }
      groups.current.forEach((g, j) => { if (g) g.visible = j === i; });
      gl.compile(scene, camera);
      i++;
      useInvite.getState().setWarm(i / SCENES.length);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [gl, scene, camera, groups]);
  return null;
}

function Sun() {
  const ref = useRef<Mesh>(null);
  return (
    <mesh
      ref={(m) => { ref.current = m; shared.sun = m; }}
      position={[0, 10, -120]}
      visible={false}
    >
      <sphereGeometry args={[6, 24, 24]} />
      <meshBasicMaterial color="#ffd9a0" transparent fog={false} toneMapped={false} />
    </mesh>
  );
}

export default function StageCanvas({ tier }: { tier: 1 | 2 | 3 }) {
  const q = PROFILES[tier];
  const groups = useRef<(Group | null)[]>([]);
  const effect = useMemo(() => new TransitionEffect(), []);

  return (
    <Canvas
      className="stage-canvas"
      dpr={q.dpr}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false, toneMapping: NoToneMapping }}
      camera={{ fov: 50, near: 0.1, far: 600, position: [0, 1, 30] }}
      aria-hidden
    >
      <SceneDirector groups={groups} effect={effect} />
      <Sun />
      <Suspense fallback={null}>
        {SCENE_COMPONENTS.map((Comp, i) => (
          <group key={SCENES[i].id} ref={(g) => { groups.current[i] = g; }} visible={i === 0} name={SCENES[i].id}>
            <Comp index={i} q={q} />
          </group>
        ))}
        <Preload all />
        <WarmUp groups={groups} />
      </Suspense>
      <PostFX q={q} transition={effect} />
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  );
}
