"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { t, type Lang } from "@/i18n";
import { useReady, useStore } from "@/lib/store";

export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={`tilt ${className}`}
      onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const b = ref.current!.getBoundingClientRect(); ref.current!.style.setProperty("--ry", `${((e.clientX - b.left) / b.width - 0.5) * 13}deg`); ref.current!.style.setProperty("--rx", `${(0.5 - (e.clientY - b.top) / b.height) * 10}deg`); }}
      onPointerLeave={() => { ref.current!.style.setProperty("--ry", "0deg"); ref.current!.style.setProperty("--rx", "0deg"); }}>{children}</div>
  );
}

export function SaveButton({ slug, lang, className = "" }: { slug: string; lang: Lang; className?: string }) {
  const ready = useReady(), on = useStore((s) => s.saved.includes(slug)) && ready, toggle = useStore((s) => s.toggle), d = t(lang).product;
  return (
    <button type="button" aria-pressed={on} aria-label={on ? d.saved : d.save} onClick={() => toggle(slug)} className={`grid size-11 place-items-center rounded-full transition-transform hover:scale-110 active:scale-90 ${on ? "text-gulal" : "text-soft hover:text-gulal"} ${className}`}>
      <svg viewBox="0 0 24 24" width="23" height="23" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" /></svg>
    </button>
  );
}

export function LeadForm({ lang, source, interest, label, message }: { lang: Lang; source: string; interest?: string; label: string; message?: boolean }) {
  const d = t(lang).lead, [st, set] = useState<"" | "busy" | "ok" | "bad">("");
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); set("busy");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch("/api/sk/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, source, interest }) }).catch(() => null);
    set(r?.ok ? "ok" : "bad");
  }
  if (st === "ok") return <p role="status" className="text-xl">{d.ok}</p>;
  return (
    <form onSubmit={send} className="grid gap-3 sm:grid-cols-2">
      <label><span className="mb-1 block">{d.name}</span><input className="field" name="name" autoComplete="name" required /></label>
      <label><span className="mb-1 block">{d.phone}</span><input className="field" name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[+0-9 \-]{10,15}" required /></label>
      {message && <label className="sm:col-span-2"><span className="mb-1 block">{d.msg}</span><input className="field" name="message" /></label>}
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><button className="btn btn-gold" disabled={st === "busy"}>{label}</button>{st === "bad" && <p role="alert">{d.bad}</p>}</div>
    </form>
  );
}

/** On phones the request form is far down the page, so a way to it stays in reach until it is in view. */
export function AskBar({ label }: { label: string }) {
  const [show, set] = useState(false);
  useEffect(() => { const ask = document.getElementById("ask"); if (!ask) return; const read = () => set(scrollY > innerHeight * 0.4 && ask.getBoundingClientRect().top > innerHeight * 0.85); read(); addEventListener("scroll", read, { passive: true }); return () => removeEventListener("scroll", read); }, []);
  return <div inert={!show} className={`buybar lg:hidden ${show ? "" : "translate-y-full"}`}><a href="#ask" className="btn btn-main w-full">{label}</a></div>;
}
