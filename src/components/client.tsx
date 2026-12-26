"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { href, t, type Lang } from "@/i18n";
import { useReady, useStore } from "@/lib/store";
import type { SceneSpec } from "@/three/models";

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

function BagLink({ lang }: { lang: Lang }) {
  const ready = useReady(), n = useStore((s) => s.items.reduce((a, i) => a + i.quantity, 0));
  return <Link href={href(lang, "/bag")} className="btn btn-gold min-h-11! px-4! py-1!">{t(lang).nav.bag}{ready && n > 0 && <span className="tabular-nums">{n}</span>}</Link>;
}

export function Header({ lang, brands }: { lang: Lang; brands: { slug: string; name: string }[] }) {
  const d = t(lang).nav, path = usePathname(), [open, setOpen] = useState(false), [solid, setSolid] = useState(false), [alt, setAlt] = useState<string>();
  const inner = path.replace(/^\/(en|hi)(?=\/|$)/, "") || "/", home = inner === "/" || brands.some((b) => inner === `/${b.slug}`);
  useEffect(() => { const f = () => setSolid(scrollY > 40); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => {
    setOpen(false);
    // A story's address differs by language, so follow the page's own hreflang link.
    const other = lang === "en" ? "hi-IN" : "en-IN", l = document.querySelector<HTMLLinkElement>(`link[rel=alternate][hreflang="${other}"]`);
    const story = /^\/blog\/./.test(inner);
    setAlt(l && story ? new URL(l.href).pathname : href(lang === "en" ? "hi" : "en", story ? "/blog" : inner));
  }, [path, lang, inner]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  const links: [string, string][] = [["/shop", d.shop], ["/studio", d.studio], ["/blog", d.blog]];
  return (
    <header className={`fixed inset-x-0 top-0 z-50 text-white transition-colors duration-300 ${solid || open || !home ? "bg-tamal" : "bg-transparent"}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:bg-gaur focus:px-4 focus:py-2 focus:text-ink">{d.skip}</a>
      <div className="wrap flex h-[4.5rem] items-center gap-6">
        <Link href={href(lang)} className="shrink-0"><Image src={lang === "hi" ? "/brand/hindi-gold.svg" : "/brand/english-gold.svg"} alt={lang === "hi" ? "सखी कुंज" : "Sakhi Kunj"} width={196} height={48} unoptimized priority className="h-10 w-auto sm:h-12" /></Link>
        <nav className="ml-auto hidden items-center gap-7 text-[1.08rem] md:flex">{links.map(([p, n]) => <Link key={p} href={href(lang, p)} aria-current={inner.startsWith(p) ? "page" : undefined} className="py-2 decoration-gaur decoration-2 underline-offset-8 hover:underline aria-[current]:underline">{n}</Link>)}</nav>
        <a href={alt ?? href(lang === "en" ? "hi" : "en")} hrefLang={lang === "en" ? "hi" : "en"} lang={lang === "en" ? "hi" : "en"} className="ml-auto py-2 md:ml-0">{d.other}</a>
        <Link href={href(lang, "/saved")} className="hidden py-2 md:block">{d.saved}</Link>
        <BagLink lang={lang} />
        <button type="button" className="-mr-2 grid size-11 place-items-center md:hidden" aria-expanded={open} aria-label={open ? d.close : d.menu} onClick={() => setOpen(!open)}><svg width="26" height="26" viewBox="0 0 26 26" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{open ? <path d="M6 6l14 14M20 6L6 20" /> : <path d="M4 9h18M4 17h18" />}</svg></button>
      </div>
      {open && (
        <nav className="h-[calc(100dvh-4.5rem)] overflow-y-auto bg-tamal md:hidden"><ul className="wrap py-4 pb-16">
          {[...links, ...brands.map((b) => [`/${b.slug}`, b.name] as [string, string]), ["/saved", d.saved] as [string, string], ["/track", d.track] as [string, string]].map(([p, n], i) => <li key={p}><Link href={href(lang, p)} className={`block py-2.5 ${i < 3 ? "font-display text-3xl" : "text-xl"} ${i === 3 ? "mt-4" : ""}`}>{n}</Link></li>)}
        </ul></nav>
      )}
    </header>
  );
}

const ProductStage = dynamic(() => import("@/three/stage").then((m) => m.ProductStage), { ssr: false });
/** The still picture is in the HTML; the live 3D model fades in over it once it has loaded. */
export function LiveProduct({ spec, image, alt, hint }: { spec: SceneSpec; image: string; alt: string; hint: string }) {
  const [go, setGo] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => { const id = setTimeout(() => setGo(true), 400); return () => clearTimeout(id); }, []);
  return (
    <div className="relative size-full">
      <Image src={image} alt={alt} fill priority sizes="(max-width: 900px) 100vw, 55vw" className={`object-contain p-[9%] transition-opacity duration-500 ${ready ? "opacity-0" : ""}`} />
      {go && <div className={`absolute inset-0 cursor-grab transition-opacity duration-700 active:cursor-grabbing ${ready ? "" : "opacity-0"}`}><ProductStage subject={{ type: "product", spec }} onReady={() => setReady(true)} /></div>}
      <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-[.95rem] text-white/85">{hint}</p>
    </div>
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
