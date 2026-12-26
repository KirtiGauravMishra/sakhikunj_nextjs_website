"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

const KunjStage = dynamic(() => import("@/three/stage").then((m) => m.KunjStage), { ssr: false });

/**
 * Pins the 3D grove behind the home page's opening panels. The panels are ordinary server-rendered
 * HTML that scrolls over it; each one maps to one stop on the camera path.
 */
export function Grove({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), scroll = useRef(0), [go, setGo] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => {
    const el = box.current!;
    const read = () => {
      const panels = el.querySelectorAll<HTMLElement>("[data-stop]"), mid = innerHeight / 2;
      let v = 0;
      panels.forEach((p, i) => { const b = p.getBoundingClientRect(), c = b.top + b.height / 2; if (c <= mid) { const n = panels[i + 1]?.getBoundingClientRect(); v = i + (n ? (mid - c) / (n.top + n.height / 2 - c) : 0); } });
      scroll.current = v;
    };
    read(); addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, thrift = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let id: ReturnType<typeof setTimeout> | undefined;
    if (!calm && !thrift) { const start = () => { id = setTimeout(() => setGo(true), 250); }; if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true }); }
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); clearTimeout(id); };
  }, []);
  return (
    <div ref={box} className="relative bg-tamal text-white">
      <div className="sticky top-0 h-svh overflow-hidden" aria-hidden>
        <Image src="/renders/home.webp" alt="" fill priority fetchPriority="high" sizes="100vw" className="object-cover" />
        {go && <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "" : "opacity-0"}`}><KunjStage scroll={scroll} onReady={() => setReady(true)} /></div>}
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(15_45_46/.94),rgb(15_45_46/.35)_46%,transparent_62%)] md:bg-[linear-gradient(90deg,rgb(15_45_46/.88),rgb(15_45_46/.42)_36%,transparent_58%)]" />
      </div>
      <div className="relative -mt-[100svh]">{children}</div>
    </div>
  );
}
