"use client";
import { useMemo, useRef, useLayoutEffect } from "react";
import { CanvasTexture, ConeGeometry, Group, InstancedMesh, MeshStandardMaterial, Object3D, RepeatWrapping, ShaderMaterial, SRGBColorSpace } from "three";
import type { SceneProps } from "../canvas/StageCanvas";
import { useSceneFrame } from "../canvas/sceneContext";
import { SkyDome } from "../three/SkyDome";
import { ArchWall } from "../three/Arch";
import { Flames } from "../three/Flames";
import { Toran } from "../three/Toran";
import { glsl } from "@/shaders";
import { smooth, useCue } from "./useCue";

function plankTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 512;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 6; i++) {
    const x = (i * 256) / 6;
    const hue = 22 + Math.random() * 6;
    g.fillStyle = `hsl(${hue} 45% ${18 + Math.random() * 6}%)`;
    g.fillRect(x, 0, 256 / 6, 512);
    g.strokeStyle = "rgba(0,0,0,0.35)";
    for (let k = 0; k < 18; k++) {
      g.beginPath();
      const gx = x + Math.random() * (256 / 6);
      g.moveTo(gx, 0);
      g.bezierCurveTo(gx + 6, 170, gx - 6, 340, gx + 3, 512);
      g.lineWidth = Math.random() * 1.2;
      g.stroke();
    }
    g.fillStyle = "rgba(0,0,0,0.6)";
    g.fillRect(x, 0, 2, 512);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

/** One gate leaf: teak planks, iron bands and the anti-elephant iron spikes. */
function GateLeaf({ side }: { side: -1 | 1 }) {
  const spikes = useRef<InstancedMesh>(null);
  const mats = useMemo(() => ({
    wood: new MeshStandardMaterial({ map: plankTexture(), roughness: 0.85 }),
    iron: new MeshStandardMaterial({ color: "#2b2b2e", metalness: 0.85, roughness: 0.4 }),
  }), []);
  const cone = useMemo(() => new ConeGeometry(0.09, 0.45, 6), []);
  useLayoutEffect(() => {
    const o = new Object3D();
    let i = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      o.position.set(-side * (0.4 + c * 0.55), 2.8 + r * 1.0, 0.35);
      o.rotation.set(Math.PI / 2, 0, 0);
      o.updateMatrix();
      spikes.current!.setMatrixAt(i++, o.matrix);
    }
    spikes.current!.instanceMatrix.needsUpdate = true;
  }, [side]);
  return (
    <group>
      <mesh material={mats.wood} position={[-side * 1.25, 3.75, 0]}><boxGeometry args={[2.5, 7.5, 0.3]} /></mesh>
      {[1.2, 3.2, 5.2, 7.0].map((y) => (
        <mesh key={y} material={mats.iron} position={[-side * 1.25, y, 0.17]}><boxGeometry args={[2.5, 0.12, 0.04]} /></mesh>
      ))}
      <instancedMesh ref={spikes} args={[cone, mats.iron, 16]} />
    </group>
  );
}

/** Scene 2 — the Maha Darwaja swings open (tutari), camera pushes through a torch-lit corridor. */
export function MahaDarwaja({ index }: SceneProps) {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const tutari = useCue(0.22, "tutari");
  const nagara = useCue(0.58, "nagara");

  const rangoli = useMemo(() => new ShaderMaterial({ ...glsl.rangoli, uniforms: { uTime: { value: 0 }, uReveal: { value: 1.2 } } }), []);
  const torches = useMemo(() => {
    const p: [number, number, number][] = [[-3.4, 4.6, 1.4], [3.4, 4.6, 1.4]];
    for (let z = -6; z > -44; z -= 7) { p.push([-3.1, 3.2, z], [3.1, 3.2, z]); }
    return p;
  }, []);

  useSceneFrame(index, (t, s) => {
    tutari(t); nagara(t);
    const open = smooth(0.22, 0.55, t) * 1.55;
    if (left.current) left.current.rotation.y = open;
    if (right.current) right.current.rotation.y = -open;
    rangoli.uniforms.uReveal.value = 0.2 + smooth(0.45, 0.9, t) * 1.0;
    rangoli.uniforms.uTime.value = s.clock.elapsedTime;
  });

  return (
    <>
      <SkyDome preset="dawn" />
      <hemisphereLight args={["#ffcf9a", "#1a0a06", 0.6]} />
      <directionalLight position={[10, 20, 30]} intensity={1.3} color="#ffb070" />
      {/* fort wall with arched gateway */}
      <group position={[0, 0, 0]}>
        <ArchWall w={5} h={7.6} outerW={36} outerH={13} depth={3} color="#5a3a2c" />
      </group>
      {[-11, 11].map((x) => (
        <mesh key={x} position={[x, 6.5, 1.5]}>
          <cylinderGeometry args={[3.2, 3.6, 13, 20]} />
          <meshStandardMaterial color="#5e3d2e" roughness={0.95} flatShading />
        </mesh>
      ))}
      {/* gate leaves hinged at the jambs */}
      <group ref={left} position={[-2.5, 0, -0.2]}><GateLeaf side={-1} /></group>
      <group ref={right} position={[2.5, 0, -0.2]}><GateLeaf side={1} /></group>
      {/* corridor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -22]}>
        <planeGeometry args={[7, 46]} />
        <meshStandardMaterial color="#3b2418" roughness={0.9} />
      </mesh>
      {[-14, -28].map((z) => (
        <mesh key={z} material={rangoli} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, z]}>
          <planeGeometry args={[5.5, 5.5]} />
        </mesh>
      ))}
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} position={[x, 3, -22]}>
          <boxGeometry args={[0.6, 6, 46]} />
          <meshStandardMaterial color="#4a2c20" roughness={0.95} />
        </mesh>
      ))}
      {[-8, -16, -24, -32, -40].map((z) => <Toran key={z} from={[-3.2, 5.4, z]} to={[3.2, 5.4, z]} sag={0.7} beads={36} drops={6} />)}
      <Flames positions={torches} scale={0.32} intensity={1.2} />
      {torches.filter((_, i) => i % 3 === 0).map((p, i) => (
        <pointLight key={i} position={[p[0] * 0.8, p[1] + 0.4, p[2]]} color="#ff8a30" intensity={10} distance={12} decay={2} />
      ))}
    </>
  );
}
