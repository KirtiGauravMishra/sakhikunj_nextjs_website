"use client";
import Link from "next/link";
import { useState } from "react";
import { href, inr, t, type Lang } from "@/i18n";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";

export function Buy({ p, lang }: { p: Product; lang: Lang }) {
  const d = t(lang).product, add = useStore((s) => s.add);
  const [i, set] = useState(Math.max(0, p.variants.findIndex((v) => v.inStock))), [done, setDone] = useState(false), v = p.variants[i];
  if (!v) return <p>{d.out}</p>;
  return (
    <div>
      <p className="flex items-baseline gap-3 text-4xl font-semibold tabular-nums">{inr(v.price)}{v.mrp > v.price && <s className="text-xl font-normal text-soft">{inr(v.mrp)}</s>}</p>
      <p className="text-soft">{d.tax}</p>
      {p.variants.length > 1 && (
        <fieldset className="mt-6"><legend className="mb-2 font-semibold">{d.choose}</legend><div className="flex flex-wrap gap-2">
          {p.variants.map((x, j) => <label key={x.sku} className={`cursor-pointer rounded-sm border-[1.5px] px-4 py-2.5 transition-colors has-[:focus-visible]:outline-2 ${j === i ? "border-tamal bg-tamal text-white" : "border-ink/25 hover:border-ink"} ${x.inStock ? "" : "line-through opacity-50"}`}><input type="radio" name="variant" className="sr-only" checked={j === i} disabled={!x.inStock} onChange={() => { set(j); setDone(false); }} />{x.name}</label>)}
        </div></fieldset>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button className="btn btn-main min-w-52" disabled={!v.inStock} onClick={() => { add({ sku: v.sku, quantity: 1 }); setDone(true); }}>{v.inStock ? d.add : d.out}</button>
        {p.configurator && <Link href={href(lang, `/studio/${p.configurator}`)} className="btn btn-line">{d.custom}</Link>}
      </div>
      <p role="status" className="mt-3 min-h-7">{done ? <>{d.added}. <Link className="font-semibold text-gulal underline underline-offset-4" href={href(lang, "/bag")}>{d.view}</Link></> : v.stockLeft ? d.left(v.stockLeft) : null}</p>
    </div>
  );
}
