"use client";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { color, line } from "@/brand/brand";
import { fabric, glow, morPankh, pichwai, wood } from "./textures";

const BRASS = "#d9a441";
const V = (x: number, y: number) => new THREE.Vector2(x, y);
const lathe = (pts: number[][], seg = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => V(x, y)), seg);

export function Brass({ c = BRASS, rough = 0.24 }: { c?: string; rough?: number }) {
  return <meshStandardMaterial color={c} metalness={1} roughness={rough} envMapIntensity={1.25} side={THREE.DoubleSide} />;
}

export function Glow({ c = color.gaur, s = 1, o = 0.7, ...p }: { c?: string; s?: number; o?: number; position?: [number, number, number] }) {
  const map = useMemo(glow, []);
  return <sprite scale={s} {...p}><spriteMaterial map={map} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>;
}

/* ---------- Lotus: three rings of eight petals ---------- */
function petalGeometry(len: number, wid: number, base: string, tip: string) {
  const U = 12, W = 18, pos: number[] = [], col: number[] = [], idx: number[] = [];
  const a = new THREE.Color(base), b = new THREE.Color(tip), c = new THREE.Color();
  for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) {
    const v = j / W, u = (i / U) * 2 - 1;
    const w = wid * Math.pow(Math.sin(Math.PI * Math.pow(v * 0.985 + 0.015, 0.72)), 0.85);
    pos.push(u * w, 0.42 * u * u * w + 0.5 * v * v * len * 0.42, v * len);
    c.copy(a).lerp(b, Math.pow(v, 1.5) * 0.85 + Math.abs(u) * 0.15 * v);
    col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const k = j * (U + 1) + i; idx.push(k, k + U + 1, k + 1, k + 1, k + U + 1, k + U + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** `open` is read every frame, so scroll can drive the bloom without a React render. */
export function Lotus({ open, tip = "#e0457f" }: { open?: { current: number }; tip?: string }) {
  const rings = useRef<THREE.Group[]>([]);
  const geos = useMemo(() => [petalGeometry(1.75, 0.5, "#fff3ee", tip), petalGeometry(1.5, 0.46, "#fff6f0", tip), petalGeometry(1.15, 0.38, "#fffaf2", "#f28fae")], [tip]);
  const stamens = useMemo(() => Array.from({ length: 48 }, (_, i) => { const a = i * 2.4; return [Math.cos(a) * (0.26 + (i % 3) * 0.04), Math.sin(a) * (0.26 + (i % 3) * 0.04)] as const; }), []);
  useFrame(({ clock }) => {
    const o = open?.current ?? 1, breathe = Math.sin(clock.elapsedTime * 0.7) * 0.02;
    rings.current.forEach((ring, r) => ring?.children.forEach((p) => { (p.children[0] as THREE.Object3D).rotation.x = -(1.42 - (1.28 - r * 0.36) * o + breathe); }));
  });
  return (
    <group>
      {geos.map((g, r) => (
        <group key={r} ref={(el) => { if (el) rings.current[r] = el; }}>
          {Array.from({ length: 8 }, (_, i) => (
            <group key={i} rotation-y={((i + (r % 2) / 2) * Math.PI) / 4}>
              <mesh geometry={g} position={[0, r * 0.05, 0.12]}>
                <meshPhysicalMaterial vertexColors side={THREE.DoubleSide} roughness={0.5} sheen={0.6} sheenColor="#ffd9e4" emissive="#5a1230" emissiveIntensity={0.22} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <mesh position-y={0.2}><cylinderGeometry args={[0.24, 0.13, 0.32, 24]} /><meshStandardMaterial color="#e9c04a" roughness={0.6} /></mesh>
      {stamens.map(([x, z], i) => (
        <group key={i} position={[x, 0.26, z]} rotation={[z * 0.9, 0, -x * 0.9]}>
          <mesh><cylinderGeometry args={[0.008, 0.008, 0.3, 5]} /><meshStandardMaterial color="#ffe08a" /></mesh>
          <mesh position-y={0.16}><sphereGeometry args={[0.022, 8, 8]} /><meshStandardMaterial color={color.gaur} emissive={color.gaur} emissiveIntensity={0.5} /></mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------- Attar bottle ---------- */
export function Attar({ liquid = "#e09a2b", hq = false }: { liquid?: string; hq?: boolean }) {
  const g = useMemo(() => {
    const body = lathe([[0, 0], [0.46, 0], [0.56, 0.08], [0.62, 0.42], [0.54, 0.86], [0.3, 1.14], [0.17, 1.22], [0.17, 1.36], [0.2, 1.38]], 10).toNonIndexed();
    body.computeVertexNormals();
    return {
      body,
      juice: lathe([[0, 0.07], [0.42, 0.07], [0.5, 0.14], [0.55, 0.42], [0.5, 0.74], [0, 0.74]], 10),
      cap: lathe([[0.23, 0], [0.25, 0.05], [0.2, 0.1], [0.22, 0.2], [0.13, 0.3], [0.1, 0.36], [0.19, 0.48], [0.16, 0.62], [0.05, 0.72], [0.06, 0.78], [0, 0.88]], 32),
      collar: new THREE.TorusGeometry(0.3, 0.035, 12, 40),
    };
  }, []);
  return (
    <group>
      <mesh geometry={g.body} renderOrder={2}>
        {hq
          ? <meshPhysicalMaterial transmission={1} thickness={0.5} roughness={0.03} ior={1.5} color="#fffdf6" flatShading side={THREE.DoubleSide} envMapIntensity={1.6} />
          : <meshPhysicalMaterial transparent opacity={0.26} roughness={0.04} metalness={0.1} color="#ffffff" flatShading envMapIntensity={2.4} depthWrite={false} side={THREE.DoubleSide} />}
      </mesh>
      <mesh geometry={g.juice}><meshPhysicalMaterial color={liquid} roughness={0.12} emissive={liquid} emissiveIntensity={0.4} clearcoat={1} /></mesh>
      <mesh geometry={g.collar} position-y={1.13} rotation-x={Math.PI / 2}><Brass /></mesh>
      <mesh geometry={g.cap} position-y={1.36}><Brass /></mesh>
      <mesh position={[0, 0.42, 0.6]}><circleGeometry args={[0.17, 8]} /><Brass rough={0.35} /></mesh>
    </group>
  );
}

/* ---------- Mala ---------- */
export type MalaSpec = { bead: string; spacer: string; tassel: string; count: 27 | 54 | 108; bare?: number };
export const MALA: MalaSpec = { bead: "#a87245", spacer: "#d9a441", tassel: color.gulal, count: 54 };

const malaCurve = new THREE.CatmullRomCurve3(
  [[0, -1.02, 0], [-0.52, -0.62, 0.05], [-0.88, 0.05, 0], [-0.78, 0.78, -0.06], [0, 1.12, -0.1], [0.78, 0.78, -0.06], [0.88, 0.05, 0], [0.52, -0.62, 0.05]].map(([x, y, z]) => new THREE.Vector3(x, y, z)), true, "catmullrom", 0.6);

export function Mala({ spec = MALA, strung = 1 }: { spec?: MalaSpec; strung?: number }) {
  const beads = useRef<THREE.InstancedMesh>(null), caps = useRef<THREE.InstancedMesh>(null);
  const n = spec.count, shown = Math.round(n * strung);
  const radius = (malaCurve.getLength() / n) * 0.49;
  const bead = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 22, 16), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const k = 1 + 0.025 * Math.sin(p.getX(i) * 9 + p.getY(i) * 5) * Math.cos(p.getZ(i) * 8); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.94, p.getZ(i) * k); }
    g.computeVertexNormals(); return g;
  }, []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color(), base = new THREE.Color(spec.bead), spacer = new THREE.Color(spec.spacer);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, isSpacer = n > 27 ? i % 9 === 4 : i % 9 === 4;
      o.position.copy(malaCurve.getPointAt(u)); o.rotation.set(i * 1.7, i * 0.9, 0);
      o.scale.setScalar(i < shown ? radius * (isSpacer ? 1.12 : 1) : 0.0001); o.updateMatrix();
      beads.current!.setMatrixAt(i, o.matrix);
      c.copy(isSpacer ? spacer : base); if (!isSpacer) c.offsetHSL(0, 0, Math.sin(i * 12.9) * 0.035);
      beads.current!.setColorAt(i, c);
      o.position.copy(malaCurve.getPointAt(i / n)); o.lookAt(o.position.clone().add(malaCurve.getTangentAt(i / n))); o.scale.setScalar(i < shown ? radius * 0.42 : 0.0001); o.updateMatrix();
      caps.current!.setMatrixAt(i, o.matrix);
    }
    beads.current!.instanceMatrix.needsUpdate = caps.current!.instanceMatrix.needsUpdate = true;
    if (beads.current!.instanceColor) beads.current!.instanceColor.needsUpdate = true;
  }, [spec.bead, spec.spacer, n, shown, radius]);
  const threads = useMemo(() => Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 0.016 * Math.sqrt(i); return [Math.cos(a) * r, Math.sin(a) * r] as const; }), []);
  return (
    <group>
      <instancedMesh key={n} ref={beads} args={[bead, undefined, n]}><meshPhysicalMaterial roughness={0.42} clearcoat={0.35} clearcoatRoughness={0.4} /></instancedMesh>
      <instancedMesh key={`c${n}`} ref={caps} args={[undefined, undefined, n]}><torusGeometry args={[1, 0.4, 8, 16]} /><Brass /></instancedMesh>
      <mesh position={[0, -1.17, 0.02]} geometry={bead} scale={0.12}><meshPhysicalMaterial color={spec.bead} roughness={0.35} clearcoat={0.5} /></mesh>
      <mesh position={[0, -1.31, 0.02]}><cylinderGeometry args={[0.045, 0.075, 0.09, 20]} /><Brass /></mesh>
      {threads.map(([x, z], i) => <mesh key={i} position={[x * 1.35, -1.55 - (i % 4) * 0.008, z * 1.35 + 0.02]} rotation={[z * 0.9, 0, -x * 0.9]}><cylinderGeometry args={[0.009, 0.013, 0.42, 5]} /><meshStandardMaterial color={spec.tassel} roughness={0.75} /></mesh>)}
    </group>
  );
}

export function MorPankh({ s = 1, ...p }: { s?: number; position?: [number, number, number]; rotation?: [number, number, number] }) {
  const map = useMemo(morPankh, []);
  return <mesh scale={s} {...p}><planeGeometry args={[0.6, 1.2, 1, 1]} /><meshStandardMaterial map={map} transparent alphaTest={0.12} side={THREE.DoubleSide} roughness={0.4} metalness={0.25} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.18} /></mesh>;
}

/* ---------- Poshak on a brass stand ---------- */
export type PoshakSpec = { cloth: string; border: string; crown: boolean };
export const POSHAK: PoshakSpec = { cloth: "#d1266b", border: "#f2c15a", crown: true };

function skirtGeometry(y0: number, y1: number, r0: number, r1: number, pleats: number, puff = 0) {
  const A = 220, H = 22, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= H; j++) for (let i = 0; i <= A; i++) {
    const v = j / H, a = (i / A) * Math.PI * 2, r = r0 + (r1 - r0) * Math.pow(v, 0.72) + puff;
    const k = r * (1 + 0.055 * v * Math.sin(a * pleats) + 0.012 * v * Math.sin(a * 5 + 1));
    pos.push(Math.cos(a) * k, y0 + (y1 - y0) * v, Math.sin(a) * k); uv.push(i / A, 1 - v);
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < A; i++) { const k = j * (A + 1) + i; idx.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function Poshak({ spec = POSHAK }: { spec?: PoshakSpec }) {
  const map = useMemo(() => fabric(spec.cloth, spec.border), [spec.cloth, spec.border]);
  const g = useMemo(() => ({
    skirt: skirtGeometry(0.98, 0.1, 0.24, 0.98, 26),
    hem: skirtGeometry(0.25, 0.085, 0.905, 0.995, 26, 0.006),
    hem2: skirtGeometry(0.4, 0.34, 0.83, 0.865, 26, 0.004),
    bodice: lathe([[0.25, 0.95], [0.27, 1.05], [0.33, 1.25], [0.3, 1.38], [0.13, 1.46]], 40),
    crown: lathe([[0.2, 0], [0.24, 0.05], [0.21, 0.1], [0.23, 0.22], [0.15, 0.4], [0.06, 0.52], [0.08, 0.58], [0, 0.66]], 40),
    base: lathe([[0, 0], [0.52, 0], [0.55, 0.04], [0.44, 0.07], [0.1, 0.1], [0.05, 0.14]], 48),
  }), []);
  return (
    <group>
      <mesh geometry={g.base}><Brass /></mesh>
      <mesh position-y={0.9}><cylinderGeometry args={[0.035, 0.035, 1.6, 16]} /><Brass /></mesh>
      <mesh geometry={g.skirt}><meshPhysicalMaterial map={map} side={THREE.DoubleSide} roughness={0.52} sheen={1} sheenRoughness={0.35} sheenColor="#ffe3c0" /></mesh>
      <mesh geometry={g.hem}><Brass c={spec.border} rough={0.38} /></mesh>
      <mesh geometry={g.hem2}><Brass c={spec.border} rough={0.38} /></mesh>
      <mesh geometry={g.bodice}><meshPhysicalMaterial map={map} side={THREE.DoubleSide} roughness={0.5} sheen={1} sheenColor="#ffe3c0" /></mesh>
      <mesh position-y={0.97} rotation-x={Math.PI / 2}><torusGeometry args={[0.255, 0.035, 12, 48]} /><Brass c={spec.border} /></mesh>
      <mesh position-y={1.2} rotation-x={Math.PI / 2 + 0.25}><torusGeometry args={[0.31, 0.02, 10, 48]} /><meshStandardMaterial color="#fff6e6" roughness={0.3} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.36, 1.27, 0]} rotation-z={s * 0.9}><capsuleGeometry args={[0.095, 0.17, 6, 16]} /><meshPhysicalMaterial map={map} roughness={0.5} sheen={1} /></mesh>)}
      {spec.crown && (
        <group position-y={1.62}>
          <mesh geometry={g.crown}><Brass rough={0.18} /></mesh>
          {Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <mesh key={i} position={[Math.sin(a) * 0.225, 0.14, Math.cos(a) * 0.225]}><sphereGeometry args={[0.03, 12, 12]} /><meshPhysicalMaterial color={i % 2 ? "#0e7c86" : "#c4262e"} roughness={0.08} clearcoat={1} /></mesh>; })}
          <MorPankh s={0.62} position={[0.1, 0.62, 0.02]} rotation={[0, 0, -0.28]} />
        </group>
      )}
    </group>
  );
}

/* ---------- Framed pichwai ---------- */
export function Chitrapat({ ground = "#17215c" }: { ground?: string }) {
  const map = useMemo(() => pichwai(ground), [ground]), w = useMemo(wood, []);
  return (
    <group position-y={1.05}>
      <mesh><planeGeometry args={[1.38, 1.84]} /><meshStandardMaterial map={map} roughness={0.75} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.16} /></mesh>
      {([[0, 0.98, 1.64, 0.13], [0, -0.98, 1.64, 0.13], [0.755, 0, 0.13, 1.84], [-0.755, 0, 0.13, 1.84]] as const).map(([x, y, a, b], i) => <mesh key={i} position={[x, y, 0.02]}><boxGeometry args={[a, b, 0.12]} /><meshStandardMaterial map={w} roughness={0.45} /></mesh>)}
      {([[0, 0.915, 1.4, 0.02], [0, -0.915, 1.4, 0.02], [0.69, 0, 0.02, 1.84], [-0.69, 0, 0.02, 1.84]] as const).map(([x, y, a, b], i) => <mesh key={i} position={[x, y, 0.07]}><boxGeometry args={[a, b, 0.03]} /><Brass /></mesh>)}
      {[-1, 1].map((x) => [-1, 1].map((y) => <mesh key={`${x}${y}`} position={[x * 0.755, y * 0.98, 0.09]}><sphereGeometry args={[0.05, 20, 16]} /><Brass /></mesh>))}
      <mesh position-z={-0.05}><boxGeometry args={[1.6, 2.06, 0.04]} /><meshStandardMaterial map={w} /></mesh>
    </group>
  );
}

/* ---------- Brass singhasan with bansuri: a seat, not a likeness ---------- */
export function Singhasan({ cushion = "#0e7c86" }: { cushion?: string }) {
  const g = useMemo(() => {
    const arch = new THREE.Shape();
    arch.moveTo(-0.78, 0); arch.lineTo(-0.78, 0.7); arch.bezierCurveTo(-0.78, 1.25, -0.3, 1.32, 0, 1.68); arch.bezierCurveTo(0.3, 1.32, 0.78, 1.25, 0.78, 0.7); arch.lineTo(0.78, 0);
    const hole = new THREE.Path();
    hole.moveTo(-0.6, 0.02); hole.lineTo(-0.6, 0.68); hole.bezierCurveTo(-0.6, 1.08, -0.22, 1.16, 0, 1.42); hole.bezierCurveTo(0.22, 1.16, 0.6, 1.08, 0.6, 0.68); hole.lineTo(0.6, 0.02);
    arch.holes.push(hole);
    return {
      arch: new THREE.ExtrudeGeometry(arch, { depth: 0.07, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 4, curveSegments: 32 }),
      pillar: lathe([[0.1, 0], [0.12, 0.04], [0.07, 0.1], [0.065, 0.3], [0.09, 0.36], [0.06, 0.42], [0.06, 0.68], [0.1, 0.74], [0.1, 0.78], [0.03, 0.84], [0.06, 0.9], [0, 0.99]], 28),
    };
  }, []);
  return (
    <group>
      {[[2.0, 0.14, 1.3, 0.07], [1.8, 0.12, 1.12, 0.2], [1.62, 0.16, 0.98, 0.34]].map(([w, h, d, y], i) => <mesh key={i} position-y={y}><boxGeometry args={[w, h, d]} /><Brass rough={0.28 + i * 0.03} /></mesh>)}
      {Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-0.78 + i * 0.13, 0.2, 0.57]} scale={[0.05, 0.05, 0.03]}><sphereGeometry args={[1, 14, 10]} /><Brass /></mesh>)}
      <mesh geometry={g.arch} position={[0, 0.42, -0.44]}><Brass rough={0.2} /></mesh>
      {Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (i / 14); return <mesh key={i} position={[Math.cos(a) * 0.72, 1.12 + Math.sin(a) * 0.78 + (i === 7 ? 0.14 : 0), -0.36]}><sphereGeometry args={[0.04, 14, 12]} /><meshPhysicalMaterial color={i % 2 ? "#c4262e" : "#0e7c86"} roughness={0.1} clearcoat={1} /></mesh>; })}
      {[-0.7, 0.7].map((x) => <mesh key={x} geometry={g.pillar} position={[x, 0.42, 0.36]}><Brass /></mesh>)}
      <mesh position={[0, 0.5, 0]} scale={[0.56, 0.12, 0.36]}><sphereGeometry args={[1, 40, 20]} /><meshPhysicalMaterial color={cushion} roughness={0.55} sheen={1} sheenColor="#d9fbff" /></mesh>
      <mesh position={[0, 0.78, -0.24]} rotation-x={-0.18} scale={[0.52, 0.3, 0.13]}><sphereGeometry args={[1, 36, 20]} /><meshPhysicalMaterial color={color.gulal} roughness={0.55} sheen={1} sheenColor="#ffd5e4" /></mesh>
      <group position={[0, 0.67, 0.06]} rotation={[0, 0.25, 0.12]}>
        <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.035, 0.035, 1.02, 20]} /><meshStandardMaterial color="#e9b65a" metalness={0.55} roughness={0.32} /></mesh>
        {[-0.3, -0.05, 0.05, 0.15, 0.25, 0.35].map((x) => <mesh key={x} position={[x, 0.033, 0.006]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.013, 12]} /><meshBasicMaterial color="#2a1204" /></mesh>)}
        {[-0.48, -0.42, 0.44, 0.5].map((x) => <mesh key={x} position-x={x} rotation-y={Math.PI / 2}><torusGeometry args={[0.036, 0.01, 8, 24]} /><meshStandardMaterial color={color.gulal} /></mesh>)}
      </group>
      <MorPankh s={0.72} position={[0.24, 1.02, -0.04]} rotation={[-0.15, 0, -0.3]} />
    </group>
  );
}

/* ---------- Masala dabba ---------- */
const SPICES = ["#e5a50a", "#b3261e", "#8a5a2b", "#5d3a1a", "#c98b3c", "#6f8a2e", "#d9622b"];
export function MasalaDabba({ hero = 0 }: { hero?: number }) {
  const g = useMemo(() => {
    const heap = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), p = heap.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const k = 1 + 0.03 * Math.sin(p.getX(i) * 31) * Math.cos(p.getZ(i) * 27); p.setY(i, Math.pow(p.getY(i), 1.35) * k); }
    heap.computeVertexNormals();
    return { heap, tin: lathe([[0, 0], [1.02, 0], [1.1, 0.06], [1.12, 0.42], [1.16, 0.46], [1.12, 0.48], [1.07, 0.44], [1.05, 0.07], [0, 0.06]], 80), bowl: lathe([[0, 0], [0.27, 0], [0.33, 0.1], [0.335, 0.3], [0.31, 0.3], [0.3, 0.1], [0, 0.03]], 48) };
  }, []);
  return (
    <group rotation-x={0.12}>
      <mesh geometry={g.tin}><Brass rough={0.26} /></mesh>
      {SPICES.map((_, i) => {
        const a = (i * Math.PI) / 3, c = SPICES[(i + hero) % 7], at: [number, number] = i === 6 ? [0, 0] : [Math.cos(a) * 0.69, Math.sin(a) * 0.69];
        return <group key={i} position={[at[0], 0.08, at[1]]}><mesh geometry={g.bowl}><Brass c="#e8c07a" rough={0.2} /></mesh><mesh geometry={g.heap} position-y={0.24} scale={[0.3, 0.2, 0.3]}><meshStandardMaterial color={c} roughness={1} emissive={c} emissiveIntensity={0.12} /></mesh></group>;
      })}
      <group position={[0.12, 0.56, 0.3]} rotation={[0.5, 0.6, 0.35]}>
        <mesh scale={[0.12, 0.05, 0.15]}><sphereGeometry args={[1, 24, 16, 0, 6.3, 1.3, 1.9]} /><Brass /></mesh>
        <mesh position={[0, 0.05, 0.46]} rotation-x={Math.PI / 2 - 0.1}><cylinderGeometry args={[0.014, 0.02, 0.7, 12]} /><Brass /></mesh>
      </group>
    </group>
  );
}

/* ---------- Temple in Braj's red sandstone, lit from within ---------- */
export function Mandir({ flag = "#f2b84b" }: { flag?: string }) {
  const flame = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => { if (flame.current) flame.current.intensity = 3 + Math.sin(clock.elapsedTime * 9) * 0.35 + Math.sin(clock.elapsedTime * 23) * 0.2; });
  const g = useMemo(() => {
    const tower = (h: number, r: number) => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 26; i++) { const v = i / 26; pts.push(V(r * Math.pow(1 - Math.pow(v, 2.1), 0.62) * (i % 2 ? 1 : 0.95) + 0.05, v * h)); }
      return new THREE.LatheGeometry(pts, 16);
    };
    const wall = new THREE.Shape(); wall.moveTo(-0.62, 0); wall.lineTo(-0.62, 0.95); wall.lineTo(0.62, 0.95); wall.lineTo(0.62, 0);
    const door = new THREE.Path(); door.moveTo(-0.3, 0); door.lineTo(-0.3, 0.42); door.bezierCurveTo(-0.3, 0.64, -0.12, 0.66, 0, 0.8); door.bezierCurveTo(0.12, 0.66, 0.3, 0.64, 0.3, 0.42); door.lineTo(0.3, 0);
    wall.holes.push(door);
    return { main: tower(1.35, 0.6), side: tower(0.62, 0.27), wall: new THREE.ExtrudeGeometry(wall, { depth: 0.1, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 24 }), kalash: lathe([[0.02, 0], [0.09, 0.03], [0.11, 0.09], [0.05, 0.15], [0.07, 0.19], [0.02, 0.25], [0, 0.33]], 28), bell: lathe([[0.075, 0], [0.06, 0.02], [0.045, 0.09], [0.02, 0.12], [0, 0.125]], 24) };
  }, []);
  const stone = <meshStandardMaterial color="#c9664a" roughness={0.82} side={THREE.DoubleSide} />;
  return (
    <group>
      {[[2.1, 1.7, 0.06], [1.86, 1.5, 0.17], [1.62, 1.3, 0.28]].map(([w, d, y], i) => <mesh key={i} position-y={y}><boxGeometry args={[w, 0.12, d]} />{stone}</mesh>)}
      <mesh geometry={g.wall} position={[0, 0.34, 0.42]}>{stone}</mesh>
      {[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 0.82, 0]}><boxGeometry args={[0.08, 0.95, 0.95]} />{stone}</mesh>)}
      <mesh position={[0, 0.82, -0.45]}><boxGeometry args={[1.24, 0.95, 0.08]} /><meshStandardMaterial color="#8c2f2a" emissive="#ff9a3c" emissiveIntensity={0.55} /></mesh>
      <mesh position-y={1.33}><boxGeometry args={[1.42, 0.1, 1.24]} />{stone}</mesh>
      <mesh geometry={g.main} position-y={1.38}>{stone}</mesh>
      {[-1, 1].map((x) => [-1, 1].map((z) => <mesh key={`${x}${z}`} geometry={g.side} position={[x * 0.48, 1.38, z * 0.4]}>{stone}</mesh>))}
      <mesh geometry={g.kalash} position-y={2.7}><Brass /></mesh>
      <mesh position={[0, 3.12, 0]}><cylinderGeometry args={[0.01, 0.01, 0.45, 8]} /><Brass /></mesh>
      <mesh position={[0.17, 3.24, 0]} rotation-z={-Math.PI / 2}><coneGeometry args={[0.1, 0.34, 3]} /><meshStandardMaterial color={flag} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={g.bell} position={[0, 0.98, 0.62]}><Brass /></mesh>
      <group position={[0, 0.34, 0.1]}><Diya s={0.6} /></group>
      <pointLight ref={flame} position={[0, 0.8, 0.2]} color="#ffa24a" distance={4} decay={1.6} />
      <Glow c="#ff9d45" s={1.5} o={0.5} position={[0, 0.75, 0.35]} />
    </group>
  );
}

export function Diya({ s = 1 }: { s?: number }) {
  const f = useRef<THREE.Mesh>(null);
  const bowl = useMemo(() => lathe([[0, 0], [0.12, 0], [0.24, 0.07], [0.3, 0.16], [0.27, 0.16], [0.2, 0.09], [0, 0.05]], 36), []);
  useFrame(({ clock }) => { if (f.current) f.current.scale.set(1, 1 + Math.sin(clock.elapsedTime * 11 + s * 9) * 0.12, 1); });
  return (
    <group scale={s}>
      <mesh geometry={bowl}><Brass c="#c98a3a" rough={0.4} /></mesh>
      <mesh ref={f} position-y={0.24} scale-y={1.2}><sphereGeometry args={[0.045, 14, 14]} /><meshBasicMaterial color="#ffe7a3" toneMapped={false} /></mesh>
      <Glow c="#ffa63d" s={0.95} o={0.75} position={[0, 0.26, 0]} />
    </group>
  );
}

/* ---------- Gift box that holds three attars ---------- */
export type GiftSpec = { box: string; scents: string[] };
export const GIFT: GiftSpec = { box: "#17403f", scents: ["#e09a2b", "#d1266b", "#7fae5c"] };
export function GiftBox({ spec = GIFT }: { spec?: GiftSpec }) {
  return (
    <group>
      {([[0, 0.05, 0, 2.3, 0.1, 1.05], [0, 0.26, 0.5, 2.3, 0.5, 0.06], [0, 0.26, -0.5, 2.3, 0.5, 0.06], [1.13, 0.26, 0, 0.06, 0.5, 1.05], [-1.13, 0.26, 0, 0.06, 0.5, 1.05]] as const).map(([x, y, z, w, h, d], i) => <mesh key={i} position={[x, y, z]}><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={spec.box} roughness={0.6} /></mesh>)}
      <mesh position={[0, 0.51, 0.53]}><boxGeometry args={[2.36, 0.03, 0.02]} /><Brass /></mesh>
      <group position={[0, 0.5, -0.52]} rotation-x={-1.95}><mesh position={[0, 0.02, 0.53]}><boxGeometry args={[2.36, 0.06, 1.1]} /><meshStandardMaterial color={spec.box} roughness={0.6} /></mesh><mesh position={[0, -0.015, 0.53]} rotation-x={Math.PI / 2}><planeGeometry args={[2.2, 0.95]} /><meshStandardMaterial color={color.kamal} roughness={0.8} side={THREE.DoubleSide} /></mesh></group>
      <mesh position={[0, 0.2, 0]}><boxGeometry args={[2.2, 0.16, 0.94]} /><meshStandardMaterial color={color.kamal} roughness={0.95} /></mesh>
      {spec.scents.map((c, i) => <group key={i} position={[(i - 1) * 0.68, 0.24, 0.02]} scale={0.52}><Attar liquid={c} /></group>)}
    </group>
  );
}

/* ---------- One entry point: what to show for a product ---------- */
export type SceneSpec = { kind: string; a?: string; b?: string; n?: number };
export function Model({ spec, hq }: { spec: SceneSpec; hq?: boolean }) {
  switch (spec.kind) {
    case "itra": return <Attar liquid={spec.a} hq={hq} />;
    case "malas": return <group position-y={1.62} scale={0.95}><Mala spec={{ ...MALA, bead: spec.a ?? MALA.bead, tassel: spec.b ?? MALA.tassel, count: (spec.n as 108) ?? 54 }} /></group>;
    case "vastra": return <Poshak spec={{ ...POSHAK, cloth: spec.a ?? POSHAK.cloth, border: spec.b ?? POSHAK.border }} />;
    case "chitrapat": return <Chitrapat ground={spec.a} />;
    case "idols": return <Singhasan cushion={spec.a} />;
    case "masale": return <MasalaDabba hero={spec.n} />;
    case "divya-darshan": return <Mandir flag={spec.a} />;
    case "gift": return <GiftBox />;
    case "diya": return <group scale={2.6}><Diya /></group>;
    case "mor-pankh": return <MorPankh s={1.9} position={[0, 1.15, 0]} />;
    default: return <Lotus tip={line(spec.kind).main} />;
  }
}
/** Rough height of each model, used to frame the camera. */
export const HEIGHT: Record<string, number> = { itra: 2.25, malas: 3, vastra: 2.75, chitrapat: 2.2, idols: 2.15, masale: 0.8, "divya-darshan": 3.4, gift: 1.7, diya: 1, "mor-pankh": 2.3 };
