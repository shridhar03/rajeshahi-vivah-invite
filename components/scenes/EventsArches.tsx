"use client";
import { useMemo } from "react";
import { Color, ShaderMaterial } from "three";
import type { SceneProps } from "../canvas/StageCanvas";
import { useSceneFrame } from "../canvas/sceneContext";
import { invite } from "@/invite.config";
import { ArchWall } from "../three/Arch";
import { Petals } from "../three/Petals";
import { Toran } from "../three/Toran";
import { GoldDust } from "../three/GoldDust";

export const ARCH_SPACING = 10;

/** Glowing backdrop seen through each arch, tinted per ceremony. */
function glowMat(tint: string) {
  return new ShaderMaterial({
    uniforms: { uColor: { value: new Color(tint) }, uTime: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
    fragmentShader: `uniform vec3 uColor; uniform float uTime; varying vec2 vUv;
      void main(){ float d=length((vUv-vec2(0.5,0.35))*vec2(1.0,1.4)); float g=smoothstep(0.75,0.0,d);
      vec3 c=mix(uColor*0.15,uColor*2.2+vec3(0.25,0.18,0.05),g); gl_FragColor=vec4(c,1.0);} `,
    fog: false,
  });
}

/** Scene 6 — horizontal colonnade of palace arches, one per ceremony. */
export function EventsArches({ index, q }: SceneProps) {
  const events = invite.events;
  const mats = useMemo(() => events.map((e) => glowMat(e.tint)), [events]);
  useSceneFrame(index, (_t, s) => mats.forEach((m) => (m.uniforms.uTime.value = s.clock.elapsedTime)));
  const width = (events.length - 1) * ARCH_SPACING;

  return (
    <>
      <ambientLight intensity={0.3} color="#ffd9b0" />
      <hemisphereLight args={["#ffcf9a", "#120a10", 0.4]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[width / 2, 0, 0]}>
        <planeGeometry args={[width + 40, 30]} />
        <meshStandardMaterial color="#24100c" roughness={0.35} metalness={0.35} />
      </mesh>
      {events.map((e, i) => {
        const x = i * ARCH_SPACING;
        return (
          <group key={e.id} position={[x, 0, -4]}>
            <ArchWall w={3.6} h={5.4} outerW={ARCH_SPACING} outerH={7.6} depth={0.8} color="#6b2a1c" />
            <mesh material={mats[i]} position={[0, 3, -1.5]}><planeGeometry args={[4, 6]} /></mesh>
            <pointLight position={[0, 3, 1.2]} color={e.tint} intensity={6} distance={9} decay={2} />
            <Toran from={[-2.4, 6.4, 0.5]} to={[2.4, 6.4, 0.5]} sag={0.5} beads={26} drops={5} />
            {e.effect === "haldi" && <Petals count={Math.round(q.petals * 0.4)} palette="haldi" speed={1.2} swirl={1.6} size={0.07} box={[5, 6, 4]} position={[0, 3, 0.5]} />}
            {e.effect === "petals" && <Petals count={Math.round(q.petals * 0.2)} palette="marigold" speed={0.5} swirl={0.6} size={0.09} box={[5, 6, 4]} position={[0, 3, 0.5]} />}
            {e.effect === "sparkle" && <GoldDust count={160} box={[4, 5, 3]} center={[0, 3, 0.5]} />}
          </group>
        );
      })}
    </>
  );
}
