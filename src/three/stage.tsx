"use client";
import { Canvas } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Scene } from "@/data/scenes";
import { Darshan } from "./darshan";
import { Safe } from "./safe";

/** Renders only while on screen. */
function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null), [on, set] = useState(true);
  useEffect(() => { const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: "80px" }); if (ref.current) io.observe(ref.current); return () => io.disconnect(); }, []);
  return [ref, on] as const;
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
