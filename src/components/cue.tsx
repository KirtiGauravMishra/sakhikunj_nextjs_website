"use client";
import Image from "next/image";
import { useRef } from "react";
import { PETALS } from "@/brand/brand";

/** The brand's flower as a compass: the petal of the kunj the visitor stands in is lit. */
const Flower = ({ at }: { at?: string }) => (
  <svg aria-hidden viewBox="-50 -50 100 100" className="size-9">{PETALS.map((k, i) => <path key={k} d="M0-14C-13-25-13-38 0-48 13-38 13-25 0-14Z" transform={`rotate(${i * 45})`} fill="var(--sk-gaur)" className="transition-opacity duration-500" opacity={k === at ? 1 : 0.32} />)}<circle r="6" fill="var(--sk-gaur)" /></svg>
);

/**
 * The sign at the foot of the screen that says there is more below, and what it is. The arrow is a real link, so it
 * works before the page's script has loaded. On a walk with several stops the flower opens all of them at once.
 */
export type Stop = { id: string; name: string; photo?: string };
export type CueWords = { scroll: string; next: string; all: string; close: string };
export function Cue({ stops, at, off, scroll, next, all, close }: { stops: Stop[]; at: number; /** The visitor has moved on. */ off?: boolean } & CueWords) {
  const s = stops[Math.min(at, stops.length - 1)], index = useRef<HTMLDialogElement>(null), kunjs = stops.filter((x) => x.photo), here = kunjs[at - 1]?.id;
  const go = (id: string) => { const to = document.getElementById(id); to?.scrollIntoView({ block: to.hasAttribute("data-stop") ? "center" : "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); return !!to; };
  return (
    <div className={`pointer-events-none sticky bottom-0 z-10 h-0 transition-[opacity,visibility] duration-300 ${off ? "invisible opacity-0" : ""}`}>
      {kunjs.length > 1 && (
        <ol className="group pointer-events-auto absolute right-3 bottom-[50svh] hidden translate-y-1/2 flex-col md:flex">
          {kunjs.map((x) => <li key={x.id}><a href={`#${x.id}`} aria-current={x.id === here ? "step" : undefined} onClick={(e) => { if (go(x.id)) e.preventDefault(); }} className="flex min-h-9 items-center justify-end gap-3 px-3"><span className={`text-[.95rem] font-semibold transition-opacity duration-300 [text-shadow:0_1px_10px_#000] group-focus-within:opacity-100 group-hover:opacity-100 ${x.id === here ? "text-gaur" : "opacity-0"}`}>{x.name}</span><span aria-hidden className={`h-[2px] rounded-full transition-all duration-500 ${x.id === here ? "w-8 bg-gaur" : "w-4 bg-white/70"}`} /></a></li>)}
        </ol>
      )}
      <div className="absolute inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] flex justify-center px-4 md:bottom-6">
        <div className="pointer-events-auto flex items-center rounded-full bg-tamal/72 p-1.5 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/.16)] backdrop-blur-md">
          {kunjs.length > 1 && <button type="button" aria-haspopup="dialog" aria-label={all} onClick={() => index.current?.showModal()} className="grid size-11 place-items-center rounded-full"><Flower at={here} /></button>}
          <a href={`#${s.id}`} onClick={(e) => { if (go(s.id)) e.preventDefault(); }} className={`flex min-h-11 items-center gap-3 ${kunjs.length > 1 ? "pl-2.5" : "pl-4"}`}>
            <span className="leading-tight">{at === 0 && <span className="block text-[.92rem] text-gaur">{scroll}</span>}<span className="block font-semibold">{at === 0 && stops.length > 1 ? "" : `${next} `}{s.name}</span></span>
            <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-gaur text-ink"><svg className="cue" width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M11 3v15M4.5 11.5 11 18l6.5-6.5" /></svg></span>
          </a>
        </div>
      </div>
      {kunjs.length > 1 && (
        <dialog ref={index} aria-label={all} className="drawer pointer-events-auto" onClick={(e) => { if (e.target === e.currentTarget) index.current?.close(); }}>
          <div className="p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"><div className="mb-4 flex items-center justify-between"><h2 className="t-card">{all}</h2><button type="button" onClick={() => index.current?.close()} className="min-h-11 px-2 font-semibold">{close}</button></div>
            <ul className="grid grid-cols-4 gap-x-3 gap-y-5">{kunjs.map((k) => <li key={k.id}><a href={`#${k.id}`} onClick={(e) => { e.preventDefault(); index.current?.close(); go(k.id); }} className={`block text-center text-[.98rem] leading-snug font-semibold ${k.id === here ? "text-gulal" : ""}`}><span className={`arch relative mb-1.5 block aspect-[4/5] bg-tamal ${k.id === here ? "ring-2 ring-gulal ring-offset-2 ring-offset-makhan" : ""}`}><Image src={k.photo!} alt="" fill sizes="110px" loading="lazy" className="framed object-cover" /></span>{k.name}</a></li>)}</ul></div>
        </dialog>
      )}
    </div>
  );
}
