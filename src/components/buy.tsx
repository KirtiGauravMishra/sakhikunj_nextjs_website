"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { href, inr, t, type Lang } from "@/i18n";
import { useStore } from "@/lib/store";
import type { Product, Quote } from "@/lib/types";

const Icon = ({ d }: { d: string }) => <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0 text-gulal"><path d={d} /></svg>;

export function Qty({ n, set, lang, max = 20 }: { n: number; set: (n: number) => void; lang: Lang; max?: number }) {
  const d = t(lang).bag;
  return <div className="flex h-13 items-center rounded-full border-[1.5px] border-ink/25"><button type="button" className="grid h-full w-12 place-items-center text-2xl disabled:opacity-35" aria-label={d.less} disabled={n <= 1} onClick={() => set(n - 1)}>−</button><span className="w-7 text-center text-lg font-semibold tabular-nums" aria-live="polite">{n}</span><button type="button" className="grid h-full w-12 place-items-center text-2xl disabled:opacity-35" aria-label={d.more} disabled={n >= max} onClick={() => set(n + 1)}>+</button></div>;
}

export function Buy({ p, lang }: { p: Product; lang: Lang }) {
  const d = t(lang).product, add = useStore((s) => s.add), tell = useStore((s) => s.tell), main = useRef<HTMLDivElement>(null);
  const [i, set] = useState(Math.max(0, p.variants.findIndex((v) => v.inStock))), [n, setN] = useState(1), [done, setDone] = useState(false), [away, setAway] = useState(false), [ship, setShip] = useState<number>(), v = p.variants[i];
  // The delivery charge comes from the same place that prices the bag, so the two always agree.
  useEffect(() => {
    if (!v?.inStock) return setShip(undefined);
    const c = new AbortController(), id = setTimeout(() => fetch("/api/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: [{ sku: v.sku, quantity: n }], lang }), signal: c.signal }).then((r) => (r.ok ? r.json() : Promise.reject())).then((q: Quote) => setShip(q.shipping)).catch(() => { if (!c.signal.aborted) setShip(undefined); }), 250);
    return () => { clearTimeout(id); c.abort(); };
  }, [v?.sku, v?.inStock, n, lang]);
  useEffect(() => { if (!main.current) return; const o = new IntersectionObserver(([e]) => setAway(!e.isIntersecting)); o.observe(main.current); return () => o.disconnect(); }, []);
  if (!v) return <p>{d.out}</p>;
  const put = () => { add({ sku: v.sku, quantity: n }); setDone(true); tell({ name: p.name, variant: [p.variants.length > 1 ? v.name : "", n > 1 ? `× ${n}` : ""].filter(Boolean).join(" "), image: p.images[0]?.url, price: v.price * n }); };
  return (
    <div>
      <p className="flex items-baseline gap-3 text-[2.5rem] leading-tight font-semibold tabular-nums">{inr(v.price)}{v.mrp > v.price && <s className="text-xl font-normal text-soft">{inr(v.mrp)}</s>}</p>
      <p className="text-soft">{d.tax}</p>
      {p.variants.length > 1 && (
        <fieldset className="mt-7"><legend className="mb-2.5 font-semibold">{d.choose}</legend><div className={`grid gap-2 ${p.variants.length > 4 ? "grid-cols-2" : ""}`}>
          {p.variants.map((x, j) => <label key={x.sku} className={`flex min-h-13 cursor-pointer items-center justify-between gap-3 rounded-sm border-[1.5px] px-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gulal ${j === i ? "border-tamal bg-white shadow-[inset_0_0_0_1px_var(--sk-tamal)]" : "border-ink/20 hover:border-ink/60"} ${x.inStock ? "" : "opacity-50"}`}><input type="radio" name="variant" className="sr-only" checked={j === i} disabled={!x.inStock} onChange={() => { set(j); setDone(false); }} /><span className={j === i ? "font-semibold" : ""}>{x.name}</span><span className={`tabular-nums ${x.inStock ? "" : "line-through"}`}>{inr(x.price)}</span></label>)}
        </div></fieldset>
      )}
      <div ref={main} className="mt-7 flex flex-wrap items-center gap-3">
        {v.inStock && <Qty n={n} set={(x) => { setN(x); setDone(false); }} lang={lang} />}
        <button className="btn btn-main min-w-48 flex-1" disabled={!v.inStock} onClick={put}>{v.inStock ? d.add : d.out}</button>
        {p.configurator && <Link href={href(lang, `/studio/${p.configurator}`)} className="btn btn-line w-full">{d.custom}</Link>}
      </div>
      <p role="status" className="mt-3 min-h-7">{done ? <>{d.added}. <Link className="font-semibold text-gulal underline underline-offset-4" href={href(lang, "/bag")}>{d.view}</Link></> : v.stockLeft ? d.left(v.stockLeft) : null}</p>
      {v.inStock && <ul className="mt-3 space-y-3 border-y border-ink/15 py-5">
        <li className="flex min-h-7 gap-3"><Icon d="M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />{ship === undefined ? d.shipLater : ship ? d.ship(inr(ship)) : d.shipFree}</li>
        <li className="flex gap-3"><Icon d="M3 7h18v11H3zM12 15a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />{t(lang).checkout.cod}</li>
      </ul>}
      {v.inStock && <div inert={!away} className={`buybar lg:hidden ${away ? "" : "translate-y-full"}`}><span className="text-2xl font-semibold tabular-nums">{inr(v.price * n)}</span>{done ? <Link className="btn btn-main flex-1" href={href(lang, "/bag")}>{d.view}</Link> : <button className="btn btn-main flex-1" onClick={put}>{d.add}</button>}</div>}
    </div>
  );
}
