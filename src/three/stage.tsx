"use client";
import { Bounds, Center, ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Studio } from "./lights";
import { GiftBox, Mala, Model, Poshak, type GiftSpec, type MalaSpec, type PoshakSpec, type SceneSpec } from "./models";
import type { Scene } from "@/data/scenes";
import { Darshan } from "./darshan";

class Safe extends Component<{ children: ReactNode; fallback?: ReactNode }, { dead: boolean }> {
  state = { dead: false };
  static getDerivedStateFromError() { return { dead: true }; }
  render() { return this.state.dead ? (this.props.fallback ?? null) : this.props.children; }
}

/** Renders only while on screen. */
function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null), [on, set] = useState(true);
  useEffect(() => { const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: "80px" }); if (ref.current) io.observe(ref.current); return () => io.disconnect(); }, []);
  return [ref, on] as const;
}

export type Subject = { type: "product"; spec: SceneSpec } | { type: "mala"; spec: MalaSpec } | { type: "poshak"; spec: PoshakSpec } | { type: "gift"; spec: GiftSpec };

export function ProductStage({ subject, still, onReady }: { subject: Subject; still?: boolean; onReady?: () => void }) {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} className="absolute inset-0">
      <Safe>
        <Canvas dpr={still ? 2 : [1, 1.8]} camera={{ fov: 30, position: [1.6, 1.4, 7] }} frameloop={on ? "always" : "never"} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: still }} onCreated={() => setTimeout(() => onReady?.(), 350)}>
          <Studio />
          <hemisphereLight args={["#ffffff", "#5b4630", 0.9]} />
          <directionalLight position={[3, 6, 5]} intensity={1.7} color="#fff1d8" />
          <Bounds fit clip={false} margin={subject.type === "product" ? 1.12 : 1.18}>
            <Center top key={subject.type}>
              {subject.type === "product" && <Model spec={subject.spec} hq={!still} />}
              {subject.type === "mala" && <Mala spec={subject.spec} strung={subject.spec.bare ?? 1} />}
              {subject.type === "poshak" && <Poshak spec={subject.spec} />}
              {subject.type === "gift" && <GiftBox spec={subject.spec} />}
            </Center>
          </Bounds>
          <ContactShadows position-y={-0.01} opacity={0.5} scale={8} blur={2.4} far={3} resolution={256} frames={still ? 2 : 60} color="#1a0f05" />
          <OrbitControls makeDefault enablePan={false} enableZoom={!still} minDistance={2.6} maxDistance={13} minPolarAngle={0.7} maxPolarAngle={1.62} autoRotate={!still} autoRotateSpeed={1.1} />
        </Canvas>
      </Safe>
    </div>
  );
}

export function KunjStage({ scenes, scroll, onReady }: { scenes: Scene[]; scroll: React.RefObject<number>; onReady?: () => void }) {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const [lite] = useState(() => window.innerWidth < 820 || (navigator.hardwareConcurrency ?? 8) <= 4);
  return (
    <div ref={ref} className="absolute inset-0">
      <Safe>
        <Canvas dpr={lite ? [1, 1.4] : [1, 1.75]} camera={{ fov: 42, position: [0, 0, 0] }} frameloop={on ? "always" : "never"} gl={{ antialias: true, powerPreference: "high-performance" }}>
          <Darshan scenes={scenes} scroll={scroll} lite={lite} onReady={() => setTimeout(() => onReady?.(), 200)} />
        </Canvas>
      </Safe>
    </div>
  );
}
