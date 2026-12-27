"use client";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { t, type Lang } from "@/i18n";

type Tab = { slug: string; name: string; photo: string };
type Piece = { slug: string; kunj: string; price: number; card: ReactNode };
/** The shop: a rail of small kunj arches that filters the shelf in place. Every piece is in the page for crawlers. */
export function ShopShelf({ tabs, items, lang }: { tabs: Tab[]; items: Piece[]; lang: Lang }) {
  const d = t(lang).shop, [kunj, setKunj] = useState(""), [sort, setSort] = useState("");
  useEffect(() => { const k = new URLSearchParams(location.search).get("kunj"); if (k && tabs.some((x) => x.slug === k)) setKunj(k); }, [tabs]);
  const pick = (k: string) => { setKunj(k); history.replaceState(history.state, "", k ? `?kunj=${k}` : location.pathname); };
  let list = kunj ? items.filter((x) => x.kunj === kunj) : items;
  if (sort) list = [...list].sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
  const tab = (x: Tab) => (
    <li key={x.slug}><button type="button" aria-pressed={kunj === x.slug} onClick={() => pick(x.slug)} className="group block w-21 text-center text-[.98rem] leading-snug font-semibold md:w-28">
      <span className={`arch relative mb-2 block aspect-[4/5] bg-tamal transition-shadow duration-300 ${kunj === x.slug ? "shadow-[0_0_0_3px_var(--sk-makhan),0_0_0_5px_var(--sk-gulal)]" : ""}`}><Image src={x.photo} alt="" fill sizes="120px" className="framed object-cover transition-[scale] duration-900 ease-kunj group-hover:scale-106" /></span>
      <span className={kunj === x.slug ? "text-gulal" : ""}>{x.name}</span></button></li>);
  return (
    <>
      <ul className="rail py-2 md:gap-5!">{tab({ slug: "", name: d.all, photo: "/kunj/pravesh/photo.webp" })}{tabs.map(tab)}</ul>
      <div className="mt-8 mb-6 flex items-center justify-between gap-4 border-t border-ink/12 pt-4"><h2 className="font-body text-base font-normal text-soft tabular-nums"><span role="status">{d.count(list.length)}</span></h2>
        <label className="flex items-center gap-2"><span className="text-soft">{d.sort}</span><select value={sort} onChange={(e) => setSort(e.target.value)} className="min-h-11 rounded-sm bg-transparent pr-1 font-semibold"><option value="">{d.featured}</option><option value="low">{d.low}</option><option value="high">{d.high}</option></select></label></div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">{list.map((x) => <li key={x.slug} className="pop-in">{x.card}</li>)}</ul>
      {!list.length && <p className="text-lg">{d.empty}</p>}
    </>
  );
}

type Row = { slug: string; group: string; card: ReactNode };
/** Chips that keep one group of a list. With one group there is nothing to choose, so no chips show. */
export function Filtered({ groups, items, all, className }: { groups: { slug: string; name: string }[]; items: Row[]; all: string; className: string }) {
  const [g, set] = useState(""), has = groups.filter((x) => items.some((i) => i.group === x.slug));
  return (
    <>
      {has.length > 1 && <ul className="rail mb-8 gap-2.5! md:mx-0! md:flex-wrap md:px-0!">{[{ slug: "", name: all }, ...has].map((x) => <li key={x.slug}><button type="button" aria-pressed={g === x.slug} onClick={() => set(x.slug)} className="chip">{x.name}</button></li>)}</ul>}
      <ul className={className}>{items.filter((x) => !g || x.group === g).map((x) => <li key={x.slug} className="pop-in">{x.card}</li>)}</ul>
    </>
  );
}
