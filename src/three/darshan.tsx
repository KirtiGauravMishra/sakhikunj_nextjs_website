"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Scene, View } from "@/data/scenes";

const NEAR = 2, FAR = 14, TAN = Math.tan((21 * Math.PI) / 180), WALK = 5.2;

const vertex = /* glsl */ `
uniform sampler2D uDepth; uniform vec3 uPick, uMove; uniform vec4 uView; uniform vec2 uHalf; uniform float uTime, uSway;
varying vec2 vUv, vNdc; varying float vZ, vD;
void main() {
  vUv = uv;
  float d = dot(texture2D(uDepth, uv).rgb, uPick); vD = d;
  // Put each point back on the ray it was seen along, so the resting view is exactly the picture.
  float z = 1.0 / (1.0 / ${FAR.toFixed(1)} + d * (1.0 / ${NEAR.toFixed(1)} - 1.0 / ${FAR.toFixed(1)}));
  vec2 ray = (uv * 2.0 - 1.0) * uHalf;
  vec3 p = vec3(ray * z, z) - uMove;
  float lift = smoothstep(0.35, 1.0, uv.y) * uSway;
  p.x += lift * (sin(uTime * 0.7 + ray.x * 5.0 + ray.y * 3.0) + 0.5 * sin(uTime * 1.6 + ray.x * 13.0)) * 0.008 * z;
  p.y += lift * sin(uTime * 0.9 + ray.x * 7.0) * 0.004 * z;
  vZ = p.z;
  gl_Position = vec4((p.xy - uView.xy * p.z) / uView.zw, 1.002 * p.z - 0.1, p.z);
  vNdc = gl_Position.xy / max(p.z, 0.05);
}`;
const fragment = /* glsl */ `
uniform sampler2D uMap; uniform float uOpen, uTime, uMist, uAspect, uSolid; uniform vec2 uPortal; uniform vec3 uGlow;
varying vec2 vUv, vNdc; varying float vZ, vD;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.15; }
void main() {
  vec4 t = texture2D(uMap, vUv);
  float a = uSolid > 0.5 ? 1.0 : t.a;
  a *= smoothstep(0.25, 0.95, vZ);
  if (a < 0.01) discard;
  vec3 c = t.rgb;
  float mist = fbm(vUv * vec2(3.2, 2.4) + vec2(uTime * 0.03, uTime * -0.008)) * fbm(vUv * vec2(1.6, 3.0) - vec2(uTime * 0.018, 0.0));
  c += uMist * mist * (1.0 - vD) * (0.35 + 0.65 * smoothstep(0.75, 0.1, vUv.y)) * mix(vec3(0.24, 0.42, 0.46), uGlow * 0.6, 0.2);
  // The opening grows, edged with its own light, until the next kunj is all around.
  vec2 q = (vNdc - uPortal) * vec2(uAspect, 1.0);
  float r = length(q) + (fbm(q * 2.4 + uTime * 0.05) - 0.5) * 0.55, R = uOpen * (uAspect + 2.6) - 0.35;
  float edge = smoothstep(R - 0.1, R + 0.42, r);
  c += uGlow * (1.0 - edge) * 0.55 * step(0.001, uOpen) + uGlow * smoothstep(0.0, 0.35, uOpen) * 0.3 * exp(-r * 2.2);
  gl_FragColor = vec4(c, a * mix(1.0, edge, step(0.001, uOpen)));
  #include <colorspace_fragment>
}`;

const PICK = [[0, 0, 1], [0, 1, 0], [1, 0, 0]] as const;
/** The depth map first, then the layers from far to near. A picture without layers is one still sheet, far away. */
type Tex = [THREE.Texture, ...THREE.Texture[]];
const flat = () => { const t = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255]), 1, 1); t.needsUpdate = true; return t; };
const cache = new Map<string, Promise<Tex>>();
function load(v: View, small: boolean) {
  const key = v.photo + small;
  if (!cache.has(key)) {
    const l = new THREE.TextureLoader(), y = v.layers, whole = y && v.depth;
    const p = Promise.all([whole ? l.loadAsync(v.depth!) : flat(), ...(whole ? (small ? [y.farSmall, y.midSmall, y.nearSmall] : [y.far, y.mid, y.near]) : [v.photo]).map((u) => l.loadAsync(u))]).then((t) => { t.slice(1).forEach((x) => { x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; }); return t as Tex; });
    p.catch(() => cache.delete(key)); cache.set(key, p);
  }
  return cache.get(key)!;
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** One picture you can walk into. `place` is its position on the path: the visitor stands in it when the scroll equals it. */
function Layers({ scene: whole, place, scroll, lite, order, onReady }: { scene: Scene; place: number; scroll: React.RefObject<number>; lite: boolean; order: number; onReady?: () => void }) {
  const upright = useThree((s) => s.size.width < s.size.height), view = (upright && whole.tall) || whole.wide, scene = { ...view, glow: whole.glow };
  const [tex, setTex] = useState<Tex | null>(null), group = useRef<THREE.Group>(null), size = useThree((s) => s.size), pointer = useThree((s) => s.pointer), drift = useRef(new THREE.Vector2());
  useEffect(() => { let live = true; load(view, lite).then((t) => { if (live) { setTex(t); onReady?.(); } }).catch(() => {}); return () => { live = false; }; }, [view.photo, lite]); // eslint-disable-line react-hooks/exhaustive-deps
  const shared = useMemo(() => ({ uDepth: { value: null as THREE.Texture | null }, uMove: { value: new THREE.Vector3() }, uView: { value: new THREE.Vector4() }, uHalf: { value: new THREE.Vector2() }, uTime: { value: 0 }, uOpen: { value: 0 }, uPortal: { value: new THREE.Vector2() }, uAspect: { value: 1 }, uGlow: { value: new THREE.Color(scene.glow) } }), [scene.glow]);
  const mats = useMemo(() => tex && tex.slice(1).map((map, i) => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, transparent: true, uniforms: { ...shared, uMap: { value: map }, uPick: { value: new THREE.Vector3(...PICK[i]) }, uSway: { value: i ? 1 : 0.6 }, uMist: { value: [0.42, 0.06, 0][i] }, uSolid: { value: i ? 0 : 1 } } })), [tex, shared]);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, lite ? 160 : 288, lite ? 90 : 162), [lite]);
  useEffect(() => () => { mats?.forEach((m) => m.dispose()); }, [mats]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }, dt) => {
    const g = group.current; if (!g || !tex) return;
    const p = scroll.current - place;
    g.visible = p > -0.72 && p < 0.93;
    if (!g.visible) return;
    const X = TAN * scene.aspect, Y = TAN, a = size.width / size.height, h = Math.min(Y, X / a) * 0.94, w = h * a;
    const at = (f: [number, number]) => [(f[0] * 2 - 1) * X, (1 - f[1] * 2) * Y];
    const [fx, fy] = at(scene.focus), [px, py] = at(scene.portal), hold = (v: number, lim: number) => Math.min(lim, Math.max(-lim, v));
    // On wide screens the words sit on the left, so the subject is kept right of the middle.
    const cx = hold(fx - (a > 1.2 ? w * 0.3 : 0), X * 0.97 - w), cy = hold(fy, Y * 0.97 - h);
    drift.current.lerp(pointer, 1 - Math.exp(-dt * 2.5));
    const go = WALK * Math.pow(Math.max(0, (p + 0.72) / 1.65), 3), t = clock.elapsedTime;
    shared.uDepth.value = tex[0]; shared.uTime.value = t; shared.uAspect.value = a; shared.uHalf.value.set(X, Y); shared.uView.value.set(cx, cy, w, h);
    shared.uMove.value.set(px * go + drift.current.x * 0.09 + Math.sin(t * 0.21) * 0.035, py * go + drift.current.y * 0.05 + Math.sin(t * 0.33) * 0.018, go);
    shared.uPortal.value.set((px - cx) / w, (py - cy) / h);
    shared.uOpen.value = smooth(0.34, 0.92, p);
  });
  return <group ref={group}>{mats?.map((m, i) => <mesh key={i} geometry={geo} material={m} frustumCulled={false} renderOrder={order * 10 + i} onBeforeRender={i ? undefined : (r) => r.clearDepth()} />)}</group>;
}

/** Petals and points of light in the air between the visitor and the trees. */
function Air({ n, scroll }: { n: number; scroll: React.RefObject<number> }) {
  const ref = useRef<THREE.ShaderMaterial>(null), dpr = useThree((s) => s.viewport.dpr), h = useThree((s) => s.size.height);
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), k = new Float32Array(n); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { p.set([r() * 9 - 4.5, r() * 5, r() * 6], i * 3); k[i] = r(); } g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("aK", new THREE.BufferAttribute(k, 1)); return g; }, [n]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uGo: { value: 0 }, uSize: { value: 1 } }), []);
  useFrame(({ clock }) => { const u = ref.current!.uniforms; u.uTime.value = clock.elapsedTime; u.uGo.value = scroll.current * 3; u.uSize.value = h * dpr; });
  return <points geometry={geo} frustumCulled={false} renderOrder={99}><shaderMaterial ref={ref} transparent depthTest={false} depthWrite={false} uniforms={uniforms}
    vertexShader={/* glsl */ `attribute float aK; uniform float uTime, uGo, uSize; varying float vK, vA, vT;
      void main() { vK = aK; vT = uTime; vec3 p = position; bool petal = aK > 0.55;
        p.y = mod(p.y - uTime * (petal ? 0.12 + aK * 0.12 : -0.02), 5.0) - 2.5; p.x += sin(uTime * 0.5 + aK * 40.0) * 0.4; p.z = -0.7 - mod(p.z - uGo, 6.0);
        gl_Position = projectionMatrix * vec4(p, 1.0); float z = -p.z; vA = smoothstep(0.7, 1.5, z) * smoothstep(6.7, 4.5, z);
        gl_PointSize = uSize * (petal ? 0.034 : 0.022) * (0.6 + aK * 0.6) / z; }`}
    fragmentShader={/* glsl */ `varying float vK, vA, vT;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0;
        if (vK > 0.55) { float a = vT * (0.6 + vK) + vK * 50.0; q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q; q.y *= 1.5 + 1.2 * abs(sin(a * 0.8)); float w = 0.62 + 0.3 * q.x, m = 1.0 - smoothstep(0.75, 1.0, length(vec2(q.x, q.y / w))); vec3 c = mix(vec3(0.55, 0.2, 0.3), vec3(0.95, 0.72, 0.75), 0.5 + 0.5 * q.x); gl_FragColor = vec4(c * 0.75, m * vA * 0.85); }
        else { float g = exp(-dot(q, q) * 7.0) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(vT * 1.3 + vK * 90.0), 2.0)); gl_FragColor = vec4(1.0, 0.82, 0.45, g * vA * smoothstep(1.0, 0.6, length(q))); } }`} /></points>;
}

/** The path through the kunjs. Only the picture around the visitor and its neighbours are loaded. */
export function Darshan({ scenes, scroll, lite, onReady }: { scenes: Scene[]; scroll: React.RefObject<number>; lite: boolean; onReady?: () => void }) {
  const [here, setHere] = useState(() => Math.floor(scroll.current)), told = useRef(false);
  useFrame(() => { const v = Math.floor(scroll.current + 0.001); if (v !== here) setHere(v); });
  return <>{scenes.map((s, i) => Math.abs(i - here) <= 1 && <Layers key={i} scene={s} place={i} scroll={scroll} lite={lite} order={scenes.length - i} onReady={() => { if (!told.current && i === here) { told.current = true; onReady?.(); } }} />)}<Air n={lite ? 50 : 110} scroll={scroll} /></>;
}
