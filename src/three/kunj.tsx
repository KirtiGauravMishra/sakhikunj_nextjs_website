"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { color, line, PETALS } from "@/brand/brand";
import { Studio } from "./lights";
import { Brass, Glow, Lotus, Model } from "./models";
import { glow } from "./textures";

const R = 9, STEP = Math.PI / 4;
const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
/** Petal i sits clockwise from north. The visitor enters from the south, so north (petal 0) is straight ahead. */
const angle = (i: number) => i * STEP;
const at = (i: number, r: number, y = 0) => new THREE.Vector3(Math.sin(angle(i)) * r, y, -Math.cos(angle(i)) * r);

function blossom(layers = 2) {
  const pos: number[] = [];
  for (let l = 0; l < layers; l++) for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283 + l * 0.45, r = 1 - l * 0.38, h = 0.22 + l * 0.32, s = 0.42;
    const c = [0, l * 0.12, 0], t = [Math.cos(a) * r, h, Math.sin(a) * r], p = [Math.cos(a - s) * r * 0.68, h * 0.55, Math.sin(a - s) * r * 0.68], q = [Math.cos(a + s) * r * 0.68, h * 0.55, Math.sin(a + s) * r * 0.68];
    pos.push(...c, ...t, ...p, ...c, ...q, ...t);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
function leaf() {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.3, 0.08, 0.45, 0, 0, 0.5, 0, 0, 0, 0, 0, 0.5, -0.3, 0.08, 0.45, 0, 0, 0.5, 0.3, 0.08, 0.45, 0, -0.06, 1.15, 0, 0, 0.5, 0, -0.06, 1.15, -0.3, 0.08, 0.45], 3));
  g.computeVertexNormals(); return g;
}

type Item = { p: THREE.Vector3; s: number; c: THREE.Color };
function Scatter({ items, geometry, glowing = 0, seed = 3 }: { items: Item[]; geometry: THREE.BufferGeometry; glowing?: number; seed?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), r = rng(seed);
    items.forEach((it, i) => { o.position.copy(it.p); o.rotation.set(r() * 6.3, r() * 6.3, r() * 6.3); o.scale.setScalar(it.s); o.updateMatrix(); ref.current!.setMatrixAt(i, o.matrix); ref.current!.setColorAt(i, it.c); });
    ref.current!.instanceMatrix.needsUpdate = true; ref.current!.computeBoundingSphere();
  }, [items, seed]);
  return <instancedMesh ref={ref} args={[geometry, undefined, items.length]}><meshStandardMaterial side={THREE.DoubleSide} roughness={0.7} emissive="#ffffff" emissiveIntensity={glowing} /></instancedMesh>;
}

/** One kunj: a phool-bangla arch in the line's colour, a plinth, and the product on it. */
function Alcove({ i, dense }: { i: number; dense: number }) {
  const slug = PETALS[i], l = line(slug), spin = useRef<THREE.Group>(null);
  const geo = useMemo(() => ({ flower: blossom(), leaf: leaf() }), []);
  const { flowers, leaves } = useMemo(() => {
    const r = rng(91 + i * 17), main = new THREE.Color(l.main), pale = new THREE.Color("#fff7ea"), kamal = new THREE.Color(color.kamal), gold = new THREE.Color(color.gaur);
    const flowers: Item[] = [], leaves: Item[] = [];
    const arch = new THREE.CatmullRomCurve3([[-1.75, 0], [-1.86, 1.2], [-1.7, 2.5], [-1.05, 3.45], [0, 4.15], [1.05, 3.45], [1.7, 2.5], [1.86, 1.2], [1.75, 0]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    const N = Math.round(330 * dense);
    for (let k = 0; k < N; k++) {
      const u = k / N, p = arch.getPointAt(u), a = r() * 6.28, w = 0.1 + 0.17 * Math.sqrt(r()) + 0.12 * Math.sin(u * Math.PI);
      p.x += Math.cos(a) * w; p.y += Math.sin(a) * w; p.z += (r() - 0.5) * 0.5;
      const q = r();
      flowers.push({ p, s: 0.1 + r() * 0.12, c: (q < 0.56 ? main : q < 0.8 ? pale : q < 0.9 ? kamal : gold).clone().offsetHSL(0, 0, (r() - 0.5) * 0.08) });
      if (k % 2) leaves.push({ p: arch.getPointAt(u).add(new THREE.Vector3((r() - 0.5) * 0.85, (r() - 0.5) * 0.85, -0.12 + (r() - 0.5) * 0.4)), s: 0.24 + r() * 0.26, c: new THREE.Color(r() > 0.5 ? "#2c7a58" : "#1b5647") });
    }
    // Jasmine strings hanging in the arch, as in a phool bangla.
    for (let s = 0; s < 9; s++) {
      const x = -1.28 + s * 0.32, top = 3.95 - Math.abs(x) * 0.72, len = 0.45 + 0.75 * Math.abs(x);
      for (let k = 0; k < len / 0.1; k++) flowers.push({ p: new THREE.Vector3(x, top - k * 0.1, -0.05), s: k === Math.floor(len / 0.1) ? 0.12 : 0.055, c: k > len / 0.1 - 1.2 ? main.clone() : pale.clone() });
    }
    return { flowers, leaves };
  }, [i, l.main, dense]);
  const plinth = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.98, 0], [1.02, 0.08], [0.86, 0.14], [0.78, 0.2], [0.78, 0.36], [0.9, 0.44], [0.96, 0.52], [0, 0.52]].map(([x, y]) => new THREE.Vector2(x, y)), 64), []);
  useFrame(({ clock }) => { if (spin.current) spin.current.rotation.y = Math.sin(clock.elapsedTime * 0.35 + i) * 0.5; });
  const p = at(i, R);
  const scale = slug === "masale" ? 0.88 : slug === "divya-darshan" ? 0.72 : slug === "malas" ? 0.86 : 0.95;
  return (
    <group position={p} rotation-y={-angle(i)}>
      <Scatter items={flowers} geometry={geo.flower} glowing={0.07} seed={i + 2} />
      <Scatter items={leaves} geometry={geo.leaf} seed={i + 40} />
      <mesh geometry={plinth}><meshStandardMaterial color="#f3e7d2" roughness={0.45} /></mesh>
      <mesh position-y={0.5} rotation-x={Math.PI / 2}><torusGeometry args={[0.95, 0.022, 10, 80]} /><Brass /></mesh>
      <Glow c={l.main} s={7} o={slug === "malas" ? 0.3 : 0.5} position={[0, 1.9, -1.5]} />
      <Glow c={color.gaur} s={3.4} o={0.28} position={[0, 1.7, -1.1]} />
      <group ref={spin} position-y={0.53} scale={scale}>
        {slug === "next" ? <group position-y={0.55} scale={0.5}><Lotus tip={l.main} /></group> : <Model spec={{ kind: slug }} />}
      </group>
    </group>
  );
}

/** Dark tamal trunks between the kunjs, each wound by a golden creeper. */
function Grove({ dense }: { dense: number }) {
  const geo = useMemo(() => {
    const trunk = (k: number) => new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, j) => new THREE.Vector3(Math.sin(j * 1.3 + k) * 0.22, j * 1.35, Math.cos(j * 1.1 + k) * 0.2)));
    return Array.from({ length: 8 }, (_, k) => {
      const c = trunk(k), pts: THREE.Vector3[] = [];
      for (let j = 0; j <= 90; j++) { const u = j / 90, a = u * 26 + k; pts.push(c.getPointAt(u).add(new THREE.Vector3(Math.cos(a) * (0.34 - u * 0.1), 0, Math.sin(a) * (0.34 - u * 0.1)))); }
      return { trunk: new THREE.TubeGeometry(c, 40, 0.27, 10), vine: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 180, 0.035, 6) };
    });
  }, []);
  const leafGeo = useMemo(leaf, []);
  const canopy = useMemo(() => {
    const r = rng(5), out: Item[] = [];
    for (let k = 0; k < 1500 * dense; k++) { const a = r() * 6.283, q = 8.6 + r() * 5.5; out.push({ p: new THREE.Vector3(Math.cos(a) * q, 4.9 + r() * 3.6 - (q - 8.6) * 0.12, Math.sin(a) * q), s: 0.45 + r() * 0.7, c: new THREE.Color(["#143f3c", "#1d5a4d", "#0f3233", "#2a6f55"][Math.floor(r() * 4)]) }); }
    for (let k = 0; k < 420 * dense; k++) { const a = r() * 6.283, q = 11 + r() * 3; out.push({ p: new THREE.Vector3(Math.cos(a) * q, r() * 5, Math.sin(a) * q), s: 0.5 + r() * 0.7, c: new THREE.Color(r() > 0.5 ? "#0f3233" : "#174a43") }); }
    return out;
  }, [dense]);
  return (
    <group>
      {geo.map((g, k) => { const p = at(k + 0.5, R + 0.7); return <group key={k} position={p}><mesh geometry={g.trunk}><meshStandardMaterial color="#123033" roughness={0.95} /></mesh><mesh geometry={g.vine}><meshStandardMaterial color={color.gaur} metalness={0.7} roughness={0.35} emissive={color.gaur} emissiveIntensity={0.16} /></mesh></group>; })}
      <Scatter items={canopy} geometry={leafGeo} />
    </group>
  );
}

/** The logo laid into the floor: eight petals that lead from the lotus pond to the eight kunjs. */
function Rangoli() {
  const g = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(0, 42);
    s.bezierCurveTo(8, 42, 9, 51, 16, 60); s.bezierCurveTo(25, 71, 34, 76, 28, 88); s.bezierCurveTo(22, 97, 8, 97, 0, 108);
    s.bezierCurveTo(-8, 97, -22, 97, -28, 88); s.bezierCurveTo(-34, 76, -25, 71, -16, 60); s.bezierCurveTo(-9, 51, -8, 42, 0, 42);
    const inner = new THREE.Path(s.getPoints(18).map((p) => new THREE.Vector2(p.x * 0.8, (p.y - 76) * 0.86 + 76)));
    const rim = s.clone(); rim.holes.push(inner);
    return { rim: new THREE.ShapeGeometry(rim, 24), fill: new THREE.ShapeGeometry(new THREE.Shape(inner.getPoints()), 12) };
  }, []);
  return (
    <group rotation-x={-Math.PI / 2} position-y={0.012}>
      {PETALS.map((slug, i) => (
        <group key={slug} rotation-z={-angle(i)} scale={0.068}>
          <mesh geometry={g.rim}><meshStandardMaterial color={color.gaur} metalness={0.85} roughness={0.3} emissive={color.gaur} emissiveIntensity={0.12} /></mesh>
          <mesh geometry={g.fill}><meshStandardMaterial color={line(slug).main} roughness={0.5} emissive={line(slug).main} emissiveIntensity={0.1} /></mesh>
          <mesh position={[0, 35.5, 0]}><circleGeometry args={[3.6, 24]} /><Brass /></mesh>
        </group>
      ))}
    </group>
  );
}

function Drift({ n }: { n: number }) {
  const petals = useRef<THREE.InstancedMesh>(null), flies = useRef<THREE.Points>(null);
  const seeds = useMemo(() => { const r = rng(77); return Array.from({ length: n }, () => [r() * 6.283, 1 + r() * 7.5, r() * 7, 0.22 + r() * 0.3, r() * 6.28]); }, [n]);
  const fly = useMemo(() => { const r = rng(33), p = new Float32Array(270); for (let i = 0; i < 90; i++) { const a = r() * 6.283, q = 2 + r() * 8; p.set([Math.cos(a) * q, 0.4 + r() * 4.5, Math.sin(a) * q], i * 3); } return p; }, []);
  const map = useMemo(glow, []), o = useMemo(() => new THREE.Object3D(), []);
  const geo = useMemo(() => { const g = new THREE.SphereGeometry(0.075, 8, 6, 0, 2.2, 0.5, 1.6); return g; }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    seeds.forEach(([a, r, y, v, w], i) => { const h = 7 - ((y + t * v) % 7); o.position.set(Math.cos(a + t * 0.03) * r + Math.sin(t * 0.7 + w) * 0.35, h, Math.sin(a + t * 0.03) * r); o.rotation.set(t * v * 3 + w, t * 0.6 + w, w); o.updateMatrix(); petals.current!.setMatrixAt(i, o.matrix); });
    petals.current!.instanceMatrix.needsUpdate = true;
    if (flies.current) { flies.current.rotation.y = t * 0.02; (flies.current.material as THREE.PointsMaterial).opacity = 0.6 + Math.sin(t * 1.7) * 0.25; }
  });
  return (
    <>
      <instancedMesh ref={petals} args={[geo, undefined, n]} frustumCulled={false}><meshStandardMaterial color="#ee6f98" side={THREE.DoubleSide} roughness={0.6} emissive="#7d1c42" emissiveIntensity={0.4} /></instancedMesh>
      <points ref={flies}><bufferGeometry><bufferAttribute attach="attributes-position" args={[fly, 3]} /></bufferGeometry><pointsMaterial map={map} color="#ffd37a" size={0.13} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
    </>
  );
}

const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };

/**
 * Camera path. `scroll.current` runs 0..8: 0 is the entrance facing the closed lotus, 1..8 is each kunj.
 * It rests on every stop so the words beside it can be read.
 */
function Rig({ scroll, bloom }: { scroll: RefObject<number>; bloom: { current: number } }) {
  const { camera, size } = useThree();
  const key = useRef<THREE.PointLight>(null), s = useRef(scroll.current), look = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ pointer, clock }, dt) => {
    s.current += (scroll.current - s.current) * (1 - Math.exp(-dt * 4.2));
    const raw = Math.min(8, Math.max(0, s.current)), base = Math.floor(raw), v = base + ease((raw - base - 0.14) / 0.72);
    bloom.current = 0.34 + 0.66 * Math.min(1, ease(clock.elapsedTime / 3.2) * 0.72 + v);
    const narrow = size.width < 820, cam = camera as THREE.PerspectiveCamera;
    const enter = Math.min(1, v), turn = Math.max(0, v - 1), a = turn * STEP;
    const mid = Math.sin((turn % 1) * Math.PI), dist = (narrow ? 6.6 : 5.5) + mid * 0.9;
    const stop = new THREE.Vector3(Math.sin(a) * (R - dist), 2.05 + mid * 0.35, -Math.cos(a) * (R - dist));
    const start = new THREE.Vector3(Math.sin(clock.elapsedTime * 0.12) * 0.45, narrow ? 3.3 : 2.7, narrow ? 8.4 : 6.4);
    cam.position.lerpVectors(start, stop, enter); cam.position.y += Math.sin(enter * Math.PI) * 1.5;
    look.set(0, narrow ? 1.25 : 1.35, 0).lerp(new THREE.Vector3(Math.sin(a) * R, 1.85, -Math.cos(a) * R), enter);
    cam.position.x += pointer.x * 0.18 * Math.cos(a); cam.position.z += pointer.x * 0.18 * Math.sin(a); cam.position.y += pointer.y * 0.1;
    cam.lookAt(look);
    const w = size.width, h = size.height;
    cam.setViewOffset(w, h, narrow ? 0 : -w * 0.19 * enter, narrow ? h * (0.04 + 0.15 * enter) : 0, w, h);
    key.current!.position.set(Math.sin(a) * (R - 3) + Math.cos(a) * 1.6, 3.6, -Math.cos(a) * (R - 3) + Math.sin(a) * 1.6);
    key.current!.intensity = 26 * enter;
  });
  return <pointLight ref={key} color="#ffe6bd" distance={9} decay={1.7} />;
}

export function Kunj({ scroll, lite }: { scroll: RefObject<number>; lite?: boolean }) {
  const bloom = useRef(0.34), dense = lite ? 0.6 : 1;
  return (
    <>
      <color attach="background" args={["#0b2425"]} />
      <fog attach="fog" args={["#0b2627", 9, 23]} />
      <Studio />
      <hemisphereLight args={["#cfeee6", "#3b2a14", 0.75]} />
      <directionalLight position={[-5, 10, 4]} color="#cfe6ff" intensity={1.5} />
      <Rig scroll={scroll} bloom={bloom} />
      <mesh rotation-x={-Math.PI / 2}><circleGeometry args={[18, 80]} /><meshStandardMaterial color="#12393a" roughness={0.42} metalness={0.35} /></mesh>
      <Rangoli />
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}><circleGeometry args={[2.15, 64]} /><meshStandardMaterial color="#0a4a50" roughness={0.06} metalness={0.7} /></mesh>
      <mesh rotation-x={Math.PI / 2} position-y={0.05}><torusGeometry args={[2.18, 0.06, 12, 90]} /><Brass /></mesh>
      <group position-y={0.22} scale={0.98}><Lotus open={bloom} /></group>
      <pointLight position={[0, 1.3, 0]} color="#ffc37a" intensity={5} distance={6} />
      <Glow c="#ffb469" s={4.6} o={0.4} position={[0, 0.9, 0]} />
      {PETALS.map((_, i) => <Alcove key={i} i={i} dense={dense} />)}
      <Grove dense={dense} />
      <Drift n={lite ? 28 : 60} />
    </>
  );
}
