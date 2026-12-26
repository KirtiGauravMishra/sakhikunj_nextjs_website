"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { BUILT_IN } from "@/data/scenes";
const KunjStage = dynamic(() => import("@/three/stage").then((m) => m.KunjStage), { ssr: false });
export function RenderStill({ at }: { at: number }) {
  const scroll = useRef(at), all = Object.values(BUILT_IN);
  return <div style={{ position: "fixed", inset: 0 }}><KunjStage scenes={all.length > 1 ? all : [...all, ...all]} scroll={scroll} onReady={() => { document.title = "ready"; }} /></div>;
}
