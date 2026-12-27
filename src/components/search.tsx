"use client";
import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { href, inr, t, type Lang } from "@/i18n";
import type { Hit } from "@/lib/types";
import type { MenuKunj } from "./header";

const ORDER: Hit["t"][] = ["piece", "yatra", "seva", "granth", "kunj", "story"];
/** Hindi is typed with and without the nukta and chandrabindu, so both sides drop them. */
const plain = (s: string) => s.normalize("NFD").toLowerCase().replace(/[\u0300-\u036f\u093c]/g, "").replace(/[\u0901\u0902]/g, "\u0902").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
let kept: { lang: Lang; hits: (Hit & { a: string; b: string })[] } | undefined;

export const SearchIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>;

/** Looks through every piece, yatra, seva, granth, kunj and story while the visitor types. */
export function Search({ lang, kunjs, open, onClose }: { lang: Lang; kunjs: MenuKunj[]; open: boolean; onClose: () => void }) {
  const d = t(lang).search, box = useRef<HTMLDialogElement>(null), [text, setText] = useState(""), [all, setAll] = useState(kept?.lang === lang ? kept.hits : null), [bad, setBad] = useState(false), q = useDeferredValue(plain(text));
  useEffect(() => {
    if (!open) { box.current?.close(); return; }
    box.current!.showModal();
    if (kept?.lang === lang) { setAll(kept.hits); return; }
    setBad(false);
    fetch(`/api/find?lang=${lang}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((x: Hit[]) => { kept = { lang, hits: x.map((h) => ({ ...h, a: plain(h.n), b: plain(`${h.n} ${h.k ?? ""} ${h.s}`) })) }; setAll(kept.hits); }).catch(() => setBad(true));
  }, [open, lang]);
  const found = useMemo(() => {
    if (!q || !all) return [];
    const words = q.split(" "), score = (h: (typeof all)[number]) => (words.every((w) => h.b.includes(w)) ? (h.a.startsWith(q) ? 3 : 0) + words.filter((w) => h.a.includes(w)).length + (h.t === "piece" ? 0.5 : 0) + 1 : 0);
    const hits = all.map((h) => ({ h, s: score(h) })).filter((x) => x.s).sort((x, y) => y.s - x.s).map((x) => x.h);
    return ORDER.map((k) => ({ k, list: hits.filter((h) => h.t === k).slice(0, 6) })).filter((g) => g.list.length);
  }, [q, all]);
  return (
    <dialog ref={box} onClose={onClose} aria-label={d.title} className="menu m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-makhan text-ink">
      <div className="wrap max-w-4xl! pb-16">
        <div className="sticky top-0 z-1 flex items-center gap-2 bg-makhan pt-4 pb-3">
          <label className="relative flex-1"><span className="sr-only">{d.title}</span><span className="absolute top-1/2 left-4 -translate-y-1/2 text-soft"><SearchIcon /></span><input type="search" autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={d.hint} enterKeyHint="search" className="field h-14 rounded-full! pl-13! text-lg [&::-webkit-search-cancel-button]:hidden" /></label>
          <button type="button" onClick={onClose} className="min-h-11 px-3 font-semibold">{t(lang).nav.close}</button>
        </div>
        {!q && <><h2 className="t-card mt-6 mb-4">{d.kunjs}</h2><ul className="grid grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-6">{kunjs.map((k) => <li key={k.slug}><Link href={href(lang, `/${k.slug}`)} onClick={onClose} className="group block text-center leading-snug font-semibold"><span className="arch relative mb-2 block aspect-[4/5] bg-tamal">{open && <Image src={k.photo} alt="" fill sizes="(max-width: 640px) 24vw, 200px" className="framed object-cover transition-[scale] duration-900 ease-kunj group-hover:scale-106" />}</span>{k.name}</Link></li>)}</ul></>}
        <div role="status" className="mt-2">
          {bad && <p className="mt-6 text-lg">{d.bad}</p>}
          {q && all && !found.length && <p className="mt-6 text-lg">{d.none(text.trim())}</p>}
          {found.map((g) => <section key={g.k} className="mt-7"><h2 className="mb-1 font-body! font-semibold text-soft">{d.kind[g.k]}</h2><ul>{g.list.map((h) => (
            <li key={h.p} className="border-b border-ink/12"><Link href={href(lang, h.p)} onClick={onClose} className="group flex items-center gap-4 py-3">
              <span className={`relative h-17 w-14 shrink-0 bg-kamal/45 ${h.t === "piece" ? "arch" : "overflow-hidden rounded-sm"}`}>{h.i ? <Image src={h.i} alt="" fill sizes="60px" className="object-cover" /> : <Image src="/brand/symbol-gold.svg" alt="" fill unoptimized className="p-3.5" />}</span>
              <span className="min-w-0 flex-1"><span className="t-name block group-hover:text-gulal">{h.n}</span><span className="block truncate text-soft">{h.s}</span></span>
              {h.m !== undefined && <span className="font-semibold tabular-nums">{inr(h.m)}</span>}
            </Link></li>))}</ul></section>)}
        </div>
      </div>
    </dialog>
  );
}
