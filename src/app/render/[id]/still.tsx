"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { SCENES } from "@/data/scenes";
import type { SceneSpec } from "@/three/models";
const ProductStage = dynamic(() => import("@/three/stage").then((m) => m.ProductStage), { ssr: false });
const KunjStage = dynamic(() => import("@/three/stage").then((m) => m.KunjStage), { ssr: false });
export function RenderStill({ id, spec }: { id: string; spec: SceneSpec }) {
  const scroll = useRef(id.startsWith("kunj-") ? Number(id.slice(5)) : 0), done = () => { document.title = "ready"; };
  return <div style={{ position: "fixed", inset: 0 }}>{id.startsWith("kunj-") ? <KunjStage scenes={[SCENES.pravesh, SCENES.pravesh, SCENES.pravesh]} scroll={scroll} onReady={done} /> : <ProductStage still subject={{ type: "product", spec }} onReady={done} />}</div>;
}
