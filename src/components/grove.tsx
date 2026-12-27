"use client";
import dynamic from "next/dynamic";
import type { Scene } from "@/data/scenes";
import { Cue, type Stop } from "./cue";
import { Poster } from "./poster";
import { useEffect, useRef, useState, type ReactNode } from "react";

const KunjStage = dynamic(() => import("@/three/stage").then((m) => m.KunjStage), { ssr: false });

/**
 * Pins the 3D grove behind the home page's opening panels. The panels are ordinary server-rendered
 * HTML that scrolls over it; each one maps to one stop on the camera path.
 */
export function Grove({ scenes, stops, cue, children }: { scenes: Scene[]; /** Where each stop leads to next, in order. */ stops: Stop[]; cue: { scroll: string; next: string }; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), scroll = useRef(0), [go, setGo] = useState(false), [ready, setReady] = useState(false), [at, setAt] = useState(0), [left, setLeft] = useState(false);
  useEffect(() => {
    const el = box.current!;
    const read = () => {
      const panels = el.querySelectorAll<HTMLElement>("[data-stop]"), mid = innerHeight / 2;
      let v = 0;
      panels.forEach((p, i) => { const b = p.getBoundingClientRect(), c = b.top + b.height / 2; if (c <= mid) { const n = panels[i + 1]?.getBoundingClientRect(); v = i + (n ? (mid - c) / (n.top + n.height / 2 - c) : Math.min(0.32, ((mid - c) / innerHeight) * 0.6)); } });
      scroll.current = v;
      setLeft(el.getBoundingClientRect().bottom < innerHeight * 0.8);
      setAt(Math.max(0, Math.round(v)));
    };
    read(); addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, thrift = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let id: ReturnType<typeof setTimeout> | undefined;
    if (!calm && !thrift) { const start = () => { id = setTimeout(() => setGo(true), 250); }; if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true }); }
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); clearTimeout(id); };
  }, []);
  return (
    <div ref={box} data-dark data-hero className="relative bg-tamal text-white">
      <div className="sticky top-0 h-svh overflow-hidden" aria-hidden>
        <Poster scene={scenes[0]} />
        {!ready && at > 0 && scenes[at] && <div key={at} className="absolute inset-0"><Poster scene={scenes[at]} lazy /></div>}
        {go && <div className={`absolute inset-0 transition-opacity duration-300 ${ready ? "" : "opacity-0"}`}><KunjStage scenes={scenes} scroll={scroll} onReady={() => setReady(true)} /></div>}
        <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,rgb(8_26_27/.8),transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(6_22_23/.94),rgb(6_22_23/.72)_34%,rgb(6_22_23/.22)_58%,transparent_70%)] md:bg-[linear-gradient(0deg,rgb(6_22_23/.72),transparent_46%),linear-gradient(90deg,rgb(6_22_23/.78),rgb(6_22_23/.3)_38%,transparent_60%)]" />
      </div>
      <div className="relative -mt-[100svh]">{children}</div>
      <Cue stops={stops} at={at} off={left} {...cue} />
    </div>
  );
}
