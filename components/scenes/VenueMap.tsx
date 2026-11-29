"use client";
import { useMemo, useRef, useLayoutEffect } from "react";
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, InstancedMesh, LatheGeometry, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry, ShaderMaterial, TubeGeometry, Vector2, Vector3 } from "three";
import type { SceneProps } from "../canvas/StageCanvas";
import { useSceneFrame } from "../canvas/sceneContext";
import { glsl } from "@/shaders";
import { SkyDome } from "../three/SkyDome";
import { createNoise2D, mulberry32 } from "../three/noise2d";
import { makeGold } from "../three/materials";
import { smooth } from "./useCue";

/** Ribbon geometry along a curve (for the river). */
function ribbon(curve: CatmullRomCurve3, width: number, segs = 120) {
  const g = new BufferGeometry();
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const p = curve.getPoint(u), tan = curve.getTangent(u);
    const side = new Vector3().crossVectors(tan, up).normalize().multiplyScalar(width / 2);
    pos.push(p.x - side.x, p.y, p.z - side.z, p.x + side.x, p.y, p.z + side.z);
    uv.push(0, u, 1, u);
    if (i < segs) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(pos.map((_, i) => (i % 3 === 1 ? 1 : 0))), 3));
  g.setIndex(idx);
  return g;
}

/** Scene 8 — stylised low-poly map of the venue with an animated gold route. */
export function VenueMap({ index }: SceneProps) {
  const route = useRef<Mesh>(null);
  const pin = useRef<Mesh>(null);
  const trees = useRef<InstancedMesh>(null);
  const { terrain, river, routeGeo, water, pinGeo, gold } = useMemo(() => {
    const n = createNoise2D(3);
    const terrain = new PlaneGeometry(80, 80, 60, 60);
    terrain.rotateX(-Math.PI / 2);
    const p = terrain.attributes.position;
    const colors = new Float32Array(p.count * 3);
    const lo = new Color("#6f8a3a"), hi = new Color("#a8865a");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const h = Math.max(0, n(x * 0.05, z * 0.05) * 4 + n(x * 0.15, z * 0.15) * 1.2) * smooth(6, 22, Math.hypot(x, z));
      p.setY(i, h);
      const c = lo.clone().lerp(hi, Math.min(1, h / 4));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    terrain.setAttribute("color", new BufferAttribute(colors, 3));
    terrain.computeVertexNormals();
    const riverCurve = new CatmullRomCurve3([new Vector3(-40, 0.15, -10), new Vector3(-15, 0.15, -4), new Vector3(0, 0.15, -12), new Vector3(20, 0.15, -6), new Vector3(40, 0.15, -14)]);
    const river = ribbon(riverCurve, 3.2);
    const routeCurve = new CatmullRomCurve3([new Vector3(-26, 0.5, 22), new Vector3(-14, 0.5, 14), new Vector3(-8, 0.5, 4), new Vector3(-2, 0.5, 1), new Vector3(3, 0.5, -1)]);
    const routeGeo = new TubeGeometry(routeCurve, 160, 0.22, 6);
    const water = new ShaderMaterial({ ...glsl.water, transparent: true, uniforms: { uTime: { value: 0 }, uDeep: { value: new Color("#1F6FB2") }, uShallow: { value: new Color("#7fc4d8") } } });
    const pinGeo = new LatheGeometry([new Vector2(0, 0), new Vector2(0.5, 0.3), new Vector2(0.8, 0.9), new Vector2(0.55, 1.5), new Vector2(0.35, 1.7), new Vector2(0.5, 1.9), new Vector2(0, 2.4)], 24);
    return { terrain, river, routeGeo, water, pinGeo, gold: makeGold({ intensity: 1.6 }) };
  }, []);

  useLayoutEffect(() => {
    const r = mulberry32(5), o = new Object3D();
    for (let i = 0; i < 160; i++) {
      const x = (r() - 0.5) * 70, z = (r() - 0.5) * 70;
      if (Math.hypot(x - 3, z + 1) < 6) { o.scale.setScalar(0); } else { o.scale.setScalar(0.6 + r() * 0.8); }
      o.position.set(x, 0.6, z);
      o.updateMatrix();
      trees.current!.setMatrixAt(i, o.matrix);
    }
    trees.current!.instanceMatrix.needsUpdate = true;
  }, []);

  useSceneFrame(index, (t, s) => {
    const drawn = smooth(0.1, 0.7, t);
    const total = routeGeo.index!.count;
    routeGeo.setDrawRange(0, Math.floor((total * drawn) / 6) * 6);
    water.uniforms.uTime.value = s.clock.elapsedTime;
    gold.uniforms.uTime.value = s.clock.elapsedTime;
    if (pin.current) {
      pin.current.position.y = 0.4 + Math.sin(s.clock.elapsedTime * 2) * 0.2;
      pin.current.rotation.y = s.clock.elapsedTime * 0.8;
    }
  });

  return (
    <>
      <SkyDome preset="dawn" />
      <hemisphereLight args={["#fff1d8", "#5a4020", 1]} />
      <directionalLight position={[20, 30, 10]} intensity={2} color="#ffe0b0" />
      <mesh geometry={terrain}><meshStandardMaterial vertexColors flatShading roughness={1} /></mesh>
      <mesh geometry={river} material={water} />
      <instancedMesh ref={trees} args={[new ConeGeometry(0.6, 1.6, 6), new MeshStandardMaterial({ color: "#2f5a2a", flatShading: true }), 160]} />
      <mesh ref={route} geometry={routeGeo}><meshBasicMaterial color="#FFB300" toneMapped={false} /></mesh>
      <mesh ref={pin} geometry={pinGeo} material={gold} position={[3, 0.4, -1]} />
      <mesh position={[3, 0.25, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 1.5, 48]} />
        <meshBasicMaterial color="#FF7722" toneMapped={false} transparent opacity={0.8} />
      </mesh>
    </>
  );
}
