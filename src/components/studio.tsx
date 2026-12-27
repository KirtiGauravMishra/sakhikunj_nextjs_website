"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { color, line } from "@/brand/brand";
import { href, inr, t, type Lang } from "@/i18n";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import type { Subject } from "@/three/stage";

const ProductStage = dynamic(() => import("@/three/stage").then((m) => m.ProductStage), { ssr: false });
type Sw = { id: string; c: string; en: string; hi: string };
const BEADS: Sw[] = [{ id: "tulsi", c: "#a87245", en: "Tulsi", hi: "तुलसी" }, { id: "chandan", c: "#d9b483", en: "Chandan", hi: "चंदन" }, { id: "rakt-chandan", c: "#7c2f23", en: "Red sandal", hi: "रक्त चंदन" }, { id: "kamal-gatta", c: "#3a2c28", en: "Lotus seed", hi: "कमल गट्टा" }, { id: "sphatik", c: "#e9f0f4", en: "Sphatik", hi: "स्फटिक" }];
const THREADS: Sw[] = [{ id: "gulal", c: color.gulal, en: "Gulal", hi: "गुलाल" }, { id: "kesar", c: "#f07a3a", en: "Kesar", hi: "केसर" }, { id: "peet", c: color.gaur, en: "Peet", hi: "पीत" }, { id: "neel", c: "#2e3f9e", en: "Neel", hi: "नील" }, { id: "panna", c: "#2f8f5b", en: "Panna", hi: "पन्ना" }, { id: "shwet", c: "#f5efe2", en: "Shwet", hi: "श्वेत" }];
const SPACERS: Sw[] = [{ id: "brass", c: "#d9a441", en: "Brass", hi: "पीतल" }, { id: "silver", c: "#d5dadd", en: "Silver tone", hi: "चाँदी रंग" }, { id: "moonga", c: "#c4262e", en: "Coral red", hi: "मूँगा लाल" }];
const ZARI: Sw[] = [{ id: "gold", c: "#f2c15a", en: "Gold", hi: "सुनहरी" }, { id: "silver", c: "#e3e6ea", en: "Silver", hi: "रुपहली" }, { id: "copper", c: "#d98555", en: "Copper", hi: "ताम्र" }];
const SCENTS: Sw[] = [{ id: "chandan", c: "#e09a2b", en: "Chandan", hi: "चंदन" }, { id: "gulab", c: "#d1266b", en: "Gulab", hi: "गुलाब" }, { id: "khus", c: "#6fa556", en: "Khus", hi: "खस" }, { id: "kewda", c: "#efe3a0", en: "Kewda", hi: "केवड़ा" }, { id: "mogra", c: "#f6f2e4", en: "Mogra", hi: "मोगरा" }];
const BOXES: Sw[] = [{ id: "tamal", c: color["tamal-2"], en: "Tamal", hi: "तमाल" }, { id: "gulal", c: color["gulal-deep"], en: "Gulal", hi: "गुलाल" }, { id: "makhan", c: "#ead9b8", en: "Makhan", hi: "माखन" }];
const by = (l: Sw[], id: string) => l.find((x) => x.id === id)!.c;

function Swatches({ legend, list, value, onChange, lang }: { legend: string; list: Sw[]; value: string; onChange: (id: string) => void; lang: Lang }) {
  return (
    <fieldset><legend className="mb-2 font-semibold">{legend}: <span className="font-normal">{list.find((x) => x.id === value)![lang]}</span></legend>
      <div className="flex flex-wrap gap-2.5">{list.map((x) => <label key={x.id} title={x[lang]} className={`grid size-12 cursor-pointer place-items-center rounded-full border-2 transition-transform hover:scale-110 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gulal ${x.id === value ? "scale-110 border-ink" : "border-transparent"}`}><input type="radio" name={legend} className="sr-only" checked={x.id === value} onChange={() => onChange(x.id)} aria-label={x[lang]} /><span className="size-9 rounded-full shadow-[inset_-4px_-5px_8px_rgb(0_0_0/.28),inset_3px_4px_6px_rgb(255_255_255/.45)]" style={{ background: x.c }} /></label>)}</div>
    </fieldset>
  );
}

export type Kind = "mala" | "poshak" | "gift-set";
export function Studio({ kind, product, lang, compact }: { kind: Kind; product: Product | null; lang: Lang; compact?: ReactNode }) {
  const d = t(lang).studio, pd = t(lang).product, add = useStore((s) => s.add), [done, setDone] = useState(false), [live, setLive] = useState(false);
  const [m, setM] = useState({ bead: "tulsi", spacer: "brass", tassel: "gulal", count: 54 as 27 | 54 | 108 }), [strung, setStrung] = useState(0);
  const [k, setK] = useState({ cloth: "gulal", zari: "gold", crown: true }), [g, setG] = useState({ box: "tamal", scents: ["chandan", "gulab", "khus"] });
  const [vi, setVi] = useState(0), v = product?.variants[kind === "mala" ? Math.max(0, product.variants.findIndex((x) => x.name.includes(String(m.count)))) : vi];
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const string = () => { clearInterval(timer.current); if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setStrung(1); let s = 0; timer.current = setInterval(() => { s += 1 / 54; setStrung(Math.min(1, s)); if (s >= 1) clearInterval(timer.current); }, 40); };
  useEffect(() => () => clearInterval(timer.current), []);
  const ready = () => { setLive(true); if (kind === "mala") string(); };
  const subject: Subject = kind === "mala" ? { type: "mala", spec: { bead: by(BEADS, m.bead), spacer: by(SPACERS, m.spacer), tassel: by(THREADS, m.tassel), count: m.count, bare: strung } } : kind === "poshak" ? { type: "poshak", spec: { cloth: by(THREADS, k.cloth), border: by(ZARI, k.zari), crown: k.crown } } : { type: "gift", spec: { box: by(BOXES, g.box), scents: g.scents.map((s) => by(SCENTS, s)) } };
  const home = kind === "mala" ? "tulsi" : kind === "poshak" ? "shringar" : "sugandh", l = line(home);
  const design = kind === "mala" ? m : kind === "poshak" ? k : g;
  const touch = <T,>(f: (x: T) => void) => (x: T) => { f(x); setDone(false); };
  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
      <div className="relative h-[58svh] min-h-96 overflow-hidden rounded-lg lg:h-[74svh]" style={{ background: l.deep }}>
        <Image src={`/kunj/${home}/photo.webp`} alt="" fill sizes="(max-width: 1024px) 100vw, 60vw" className="scale-110 object-cover blur-[7px] brightness-75" /><div aria-hidden className="absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_52%,rgb(255_240_208/.42),transparent)]" />
        <div className={`absolute inset-0 cursor-grab transition-opacity duration-700 active:cursor-grabbing ${live ? "" : "opacity-0"}`}><ProductStage subject={subject} onReady={ready} /></div>
        <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-white/85">{pd.drag}</p>
      </div>
      <div className="flex flex-col gap-6 self-center">
        {compact}
        {kind === "mala" && <>
          <Swatches legend={d.bead} list={BEADS} value={m.bead} lang={lang} onChange={touch((bead) => setM({ ...m, bead }))} />
          <fieldset><legend className="mb-2 font-semibold">{d.count}</legend><div className="flex gap-2">{([27, 54, 108] as const).map((n) => <label key={n} className={`cursor-pointer rounded-full border-[1.5px] px-6 py-2.5 tabular-nums has-[:focus-visible]:outline-2 ${m.count === n ? "border-tamal bg-tamal text-white" : "border-ink/25 hover:border-ink"}`}><input type="radio" name="count" className="sr-only" checked={m.count === n} onChange={() => { setM({ ...m, count: n }); setDone(false); }} />{n}</label>)}</div></fieldset>
          <Swatches legend={d.spacer} list={SPACERS} value={m.spacer} lang={lang} onChange={touch((spacer) => setM({ ...m, spacer }))} />
          <Swatches legend={d.tassel} list={THREADS} value={m.tassel} lang={lang} onChange={touch((tassel) => setM({ ...m, tassel }))} />
          <button type="button" onClick={string} className="self-start font-semibold text-gulal underline underline-offset-4">{d.string}</button>
        </>}
        {kind === "poshak" && <>
          <Swatches legend={d.cloth} list={THREADS} value={k.cloth} lang={lang} onChange={touch((cloth) => setK({ ...k, cloth }))} />
          <Swatches legend={d.zari} list={ZARI} value={k.zari} lang={lang} onChange={touch((zari) => setK({ ...k, zari }))} />
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold"><input type="checkbox" className="size-5 accent-gulal" checked={k.crown} onChange={(e) => { setK({ ...k, crown: e.target.checked }); setDone(false); }} />{d.crown}</label>
          {product && product.variants.length > 1 && <label className="font-semibold">{d.size}<select className="field mt-2 font-normal" value={vi} onChange={(e) => { setVi(+e.target.value); setDone(false); }}>{product.variants.map((x, i) => <option key={x.sku} value={i} disabled={!x.inStock}>{x.name}</option>)}</select></label>}
        </>}
        {kind === "gift-set" && <>
          <Swatches legend={d.box} list={BOXES} value={g.box} lang={lang} onChange={touch((box) => setG({ ...g, box }))} />
          {[0, 1, 2].map((i) => <Swatches key={i} legend={`${d.slot} ${i + 1}`} list={SCENTS} value={g.scents[i]} lang={lang} onChange={touch((s) => setG({ ...g, scents: g.scents.map((x, j) => (j === i ? s : x)) }))} />)}
        </>}
        {product && v && <div className="flex flex-wrap items-center gap-5"><span className="text-3xl font-semibold tabular-nums">{inr(v.price)}</span><button className="btn btn-main" disabled={!v.inStock} onClick={() => { add({ sku: v.sku, quantity: 1, customization: { kind, ...design } }); setDone(true); }}>{v.inStock ? pd.add : pd.out}</button></div>}
        <p role="status" className="min-h-7">{done && <>{pd.added}. <Link className="font-semibold text-gulal underline underline-offset-4" href={href(lang, "/bag")}>{pd.view}</Link></>}</p>
      </div>
    </div>
  );
}
