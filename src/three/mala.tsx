"use client";
import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Studio } from "./lights";
import { Safe } from "./safe";

/** Beads are one unit in radius and the string grows with their number, so a bead always looks as large as it does in the hand. */
export type MalaSpec = { bead: string; look: "wood" | "seed" | "glass"; spacer: string; metal: boolean; tassel: string; count: 27 | 54 | 108 };
const LOOK = { wood: { roughness: 0.58, clearcoat: 0.22, bump: 1.1 }, seed: { roughness: 0.5, clearcoat: 0.35, bump: 2.4 }, glass: { roughness: 0.04, clearcoat: 1, bump: 0 } } as const;

/** Grain drawn in code: long uneven lines with a few darker pores. */
function grain() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256;
  const x = c.getContext("2d")!; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = "#e6e0d8"; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 230; i++) { const y = r() * 256, h = 3 + r() * 9; x.strokeStyle = `rgba(${r() > 0.45 ? "92,62,38" : "255,250,240"},${0.05 + r() * 0.17})`; x.lineWidth = 0.5 + r() * 2.2; x.beginPath(); for (let u = 0; u <= 512; u += 32) x.lineTo(u, y + Math.sin((u / 512) * Math.PI * 2 + i) * h); x.stroke(); }
  for (let i = 0; i < 320; i++) { x.fillStyle = `rgba(70,42,22,${0.1 + r() * 0.25})`; x.fillRect(r() * 512, r() * 256, 3 + r() * 12, 0.8 + r()); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** A turned bead: a little flat at the ends, with the hole where the thread goes in. Its axis is Y. */
function turned() {
  const p: THREE.Vector2[] = [new THREE.Vector2(0.13, -0.72), new THREE.Vector2(0.2, -0.86)];
  for (let i = 0; i <= 18; i++) { const a = -1.31 + (i / 18) * 2.62; p.push(new THREE.Vector2(Math.cos(a), Math.sin(a) * 0.93)); }
  p.push(new THREE.Vector2(0.2, 0.86), new THREE.Vector2(0.13, 0.72));
  return new THREE.LatheGeometry(p, 28);
}
const GAP = 2.02, UP = new THREE.Vector3(0, 1, 0);
/** The string as it lies on a table: two strands that meet at the sumeru bead, closest to the viewer. */
function path(n: number) {
  const long = n * GAP, w = Math.min(7.2, long / 7), l = (long - Math.PI * w) / 2 + w, pts: THREE.Vector3[] = [], k = Math.max(5, Math.round(l / 7));
  const wave = (z: number, side: number) => Math.sin(z * 0.16 + side) * 0.75 * Math.min(1, z / 14);
  pts.push(new THREE.Vector3(0, 0, 0), new THREE.Vector3(w * 0.62, 0, -w * 0.42));
  for (let i = 1; i < k; i++) { const z = w + ((l - w) * i) / k; pts.push(new THREE.Vector3(w + wave(z, 0.4), 0, -z)); }
  pts.push(new THREE.Vector3(w * 0.7, 0, -l - w * 0.5), new THREE.Vector3(0, 0, -l - w * 0.85), new THREE.Vector3(-w * 0.7, 0, -l - w * 0.5));
  for (let i = k - 1; i > 0; i--) { const z = w + ((l - w) * i) / k; pts.push(new THREE.Vector3(-w + wave(z, 2.1), 0, -z)); }
  pts.push(new THREE.Vector3(-w * 0.62, 0, -w * 0.42));
  return new THREE.CatmullRomCurve3(pts, true, "centripetal");
}
function tasselGeometry() {
  const g: number[] = [], nr: number[] = []; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, idx: number[] = [];
  for (let i = 0; i < 150; i++) {
    const a = (r() - 0.5) * 2, len = 6.6 + r() * 0.5, lift = r() * 0.75, c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a * 0.42, 0.28 + lift * 0.9, 0), new THREE.Vector3(a * 1.05, 0.32 + lift, len * 0.45), new THREE.Vector3(a * 1.5 + (r() - 0.5) * 0.5, 0.09 + lift * 0.45, len));
    const tube = new THREE.TubeGeometry(c, 9, 0.062, 5), at = g.length / 3; g.push(...tube.attributes.position.array); nr.push(...tube.attributes.normal.array); idx.push(...[...tube.index!.array].map((x) => x + at)); tube.dispose();
  }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.Float32BufferAttribute(g, 3)); out.setAttribute("normal", new THREE.Float32BufferAttribute(nr, 3)); out.setIndex(idx); return out;
}

function Mala({ spec, strung }: { spec: MalaSpec; strung: number }) {
  const { bead, look, spacer, metal, tassel, count: n } = spec, L = LOOK[look], invalidate = useThree((s) => s.invalidate);
  const beads = useRef<THREE.InstancedMesh>(null), rings = useRef<THREE.InstancedMesh>(null);
  const g = useMemo(() => ({ bead: turned(), map: grain(), tassel: tasselGeometry(), ring: new THREE.TorusGeometry(0.5, 0.2, 12, 28) }), []);
  useEffect(() => () => { g.bead.dispose(); g.map.dispose(); g.tassel.dispose(); g.ring.dispose(); }, [g]);
  const curve = useMemo(() => path(n), [n]), cord = useMemo(() => new THREE.TubeGeometry(curve, n * 3, 0.14, 6, true), [curve, n]), size = curve.getLength() / n / GAP;
  useEffect(() => () => cord.dispose(), [cord]);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color(), base = new THREE.Color(bead), other = new THREE.Color(spacer), turn = new THREE.Quaternion();
    for (let i = 0; i < n; i++) {
      // Beads come on from the sumeru outwards, one on each strand.
      const u = ((i + 0.6) / n) % 1, rank = Math.min(i, n - 1 - i) * 2, on = rank < strung * (n + 1), special = i % 9 === 4;
      o.position.copy(curve.getPointAt(u)); o.quaternion.setFromUnitVectors(UP, curve.getTangentAt(u)); turn.setFromAxisAngle(UP, i * 2.399); o.quaternion.multiply(turn);
      o.scale.setScalar(on ? size * (special ? 0.94 : 0.985 + Math.sin(i * 7.3) * 0.02) : 0.0001); o.updateMatrix(); beads.current!.setMatrixAt(i, o.matrix);
      c.copy(special ? other : base); if (!special) c.offsetHSL(Math.sin(i * 3.1) * 0.006, 0, Math.sin(i * 12.9) * 0.028); beads.current!.setColorAt(i, c);
      const v = (i + 0.1) / n; o.position.copy(curve.getPointAt(v)); o.lookAt(o.position.clone().add(curve.getTangentAt(v))); const near = i % 9 === 4 || i % 9 === 5; o.scale.setScalar(on && near ? size : 0.0001); o.updateMatrix(); rings.current!.setMatrixAt(i, o.matrix);
    }
    beads.current!.instanceMatrix.needsUpdate = rings.current!.instanceMatrix.needsUpdate = true; if (beads.current!.instanceColor) beads.current!.instanceColor.needsUpdate = true;
    invalidate();
  }, [bead, spacer, tassel, look, metal, n, strung, curve, size, invalidate]);
  const skin = <meshPhysicalMaterial key={look} map={L.bump ? g.map : null} bumpMap={L.bump ? g.map : null} bumpScale={L.bump} roughness={L.roughness} clearcoat={L.clearcoat} clearcoatRoughness={0.35} transparent={look === "glass"} opacity={look === "glass" ? 0.72 : 1} envMapIntensity={look === "glass" ? 1.7 : 0.75} />;
  return (
    <group position-y={1}>
      <mesh geometry={cord} castShadow><meshStandardMaterial color={tassel} roughness={0.9} /></mesh>
      <instancedMesh key={n} ref={beads} args={[g.bead, undefined, n]} castShadow receiveShadow frustumCulled={false}>{skin}</instancedMesh>
      <instancedMesh key={`r${n}`} ref={rings} args={[g.ring, undefined, n]} castShadow frustumCulled={false}><meshStandardMaterial color={metal ? spacer : "#c99a3f"} metalness={1} roughness={0.28} /></instancedMesh>
      <group position={[0, 0.28, 1.55]}>
        <mesh geometry={g.bead} rotation-x={Math.PI / 2} scale={1.34} castShadow receiveShadow>{<meshPhysicalMaterial color={bead} map={L.bump ? g.map : null} bumpMap={L.bump ? g.map : null} bumpScale={L.bump} roughness={L.roughness} clearcoat={L.clearcoat} />}</mesh>
        <mesh position={[0, -0.1, 1.85]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.62, 0.5, 0.95, 28]} /><meshStandardMaterial color={metal ? spacer : "#c99a3f"} metalness={1} roughness={0.27} /></mesh>
        <mesh geometry={g.tassel} position={[0, -1.18, 2.15]} castShadow receiveShadow><meshStandardMaterial color={tassel} roughness={0.72} /></mesh>
      </group>
    </group>
  );
}

/** The mala on a pale table, seen from close by. It draws only when something changes. */
export function MalaStage({ spec, strung, onReady }: { spec: MalaSpec; strung: number; onReady?: () => void }) {
  const [tall, setTall] = useState(true), box = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = box.current!.getBoundingClientRect(); setTall(b.width < b.height * 1.15); }, []);
  return (
    <div ref={box} className="absolute inset-0"><Safe>
      <Canvas key={String(tall)} shadows="percentage" dpr={[1, 1.8]} frameloop="demand" camera={{ fov: 28, near: 1, far: 160, position: tall ? [5, 37, 33] : [6, 28, 27] }} gl={{ antialias: true, alpha: true }} onCreated={() => setTimeout(() => onReady?.(), 250)}>
        <Studio k={0.62} />
        <hemisphereLight args={["#fffaf0", "#cdb795", 1.15]} />
        <directionalLight position={[-14, 26, -10]} intensity={2.3} color="#fff0d6" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={7} shadow-bias={-0.0006} shadow-normalBias={0.05} shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={34} shadow-camera-bottom={-26} shadow-camera-near={4} shadow-camera-far={90} />
        <Mala spec={spec} strung={strung} />
        <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[260, 260]} /><shadowMaterial color="#5a3c1c" opacity={0.36} /></mesh>
        <OrbitControls makeDefault target={[0, 0, tall ? -1.5 : 0.5]} enablePan={false} minDistance={22} maxDistance={64} minPolarAngle={0.15} maxPolarAngle={1.15} enableDamping />
      </Canvas>
    </Safe></div>
  );
}
