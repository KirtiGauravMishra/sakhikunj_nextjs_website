"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { color } from "@/brand/brand";
import { ITRAS, type Kind } from "@/data/studio";
import { inr, t, type Lang } from "@/i18n";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import type { MalaSpec } from "@/three/mala";

const MalaStage = dynamic(() => import("@/three/mala").then((m) => m.MalaStage), { ssr: false });
type Sw = { id: string; c: string; en: string; hi: string };
const BEADS: (Sw & { look: MalaSpec["look"] })[] = [{ id: "tulsi", c: "#c08a55", en: "Tulsi", hi: "तुलसी", look: "wood" }, { id: "chandan", c: "#e2c190", en: "Chandan", hi: "चंदन", look: "wood" }, { id: "rakt-chandan", c: "#8c3524", en: "Red sandal", hi: "रक्त चंदन", look: "wood" }, { id: "kamal-gatta", c: "#46342c", en: "Lotus seed", hi: "कमल गट्टा", look: "seed" }, { id: "sphatik", c: "#eef3f5", en: "Sphatik", hi: "स्फटिक", look: "glass" }];
const THREADS: Sw[] = [{ id: "gulal", c: color.gulal, en: "Gulal", hi: "गुलाल" }, { id: "kesar", c: "#ee7a2c", en: "Kesar", hi: "केसर" }, { id: "peet", c: "#f2b01e", en: "Peet", hi: "पीत" }, { id: "neel", c: "#2b3a94", en: "Neel", hi: "नील" }, { id: "panna", c: "#1f7a4d", en: "Panna", hi: "पन्ना" }, { id: "shwet", c: "#f7f2e8", en: "Shwet", hi: "श्वेत" }];
const CLOTHS: Sw[] = [{ id: "lal", c: "#d1123a", en: "Lal", hi: "लाल" }, ...THREADS, { id: "jamuni", c: "#7a1f4d", en: "Jamuni", hi: "जामुनी" }];
const SPACERS: (Sw & { metal: boolean })[] = [{ id: "brass", c: "#d9a441", en: "Brass", hi: "पीतल", metal: true }, { id: "silver", c: "#dfe3e6", en: "Silver tone", hi: "चाँदी रंग", metal: true }, { id: "moonga", c: "#c4262e", en: "Coral red", hi: "मूँगा लाल", metal: false }];
const ZARI: Sw[] = [{ id: "gold", c: "#e8cf9a", en: "Gold", hi: "सुनहरी" }, { id: "silver", c: "#dfe3e8", en: "Silver", hi: "रुपहली" }, { id: "copper", c: "#d99a72", en: "Copper", hi: "ताम्र" }];
const BOXES: Sw[] = [{ id: "tamal", c: color["tamal-2"], en: "Tamal", hi: "तमाल" }, { id: "gulal", c: color["gulal-deep"], en: "Gulal", hi: "गुलाल" }, { id: "makhan", c: "#ead9b8", en: "Makhan", hi: "माखन" }];
const by = <T extends Sw>(l: readonly T[], id: string) => l.find((x) => x.id === id)!;

function Swatches({ legend, list, value, onChange, lang }: { legend: string; list: readonly Sw[]; value: string; onChange: (id: string) => void; lang: Lang }) {
  return (
    <fieldset><legend className="mb-1.5 font-semibold">{legend}: <span className="font-normal">{by(list, value)[lang]}</span></legend>
      <div className="-ml-1 flex flex-wrap gap-1.5">{list.map((x) => <label key={x.id} title={x[lang]} className={`grid size-12 cursor-pointer place-items-center rounded-full border-2 transition-[scale,border-color] duration-300 hover:scale-106 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gulal ${x.id === value ? "border-ink" : "border-transparent"}`}><input type="radio" name={legend} className="sr-only" checked={x.id === value} onChange={() => onChange(x.id)} aria-label={x[lang]} /><span className="size-9 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/.12)]" style={{ background: x.c }} /></label>)}</div>
    </fieldset>
  );
}

/** The real photograph of the poshak. Its cloth and zari are neutral, and each colour is laid over its own part. */
function PoshakPhoto({ parts, alt }: { parts: [string, string][]; alt: string }) {
  return (
    <div role="img" aria-label={alt} className="absolute inset-0 isolate bg-[#efe8da]"><div className="absolute top-1/2 left-1/2 aspect-square w-[max(100%,min(128%,74svh))] -translate-x-1/2 -translate-y-1/2">
      <Image src="/studio/poshak-base.webp" alt="" fill priority sizes="(max-width: 1024px) 128vw, 900px" />
      {parts.map(([k, c]) => <span key={k} className="absolute inset-0 mix-blend-multiply transition-[background-color] duration-500" style={{ backgroundColor: c, maskImage: `url(/studio/poshak-${k}.webp)`, WebkitMaskImage: `url(/studio/poshak-${k}.webp)`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }} />)}
    </div></div>
  );
}

/** An open gift box from above: three niches, each with the photograph of the itra that stands in it. */
function GiftBox({ box, picks, at, onPick, photos, lang }: { box: string; picks: string[]; at: number; onPick: (i: number) => void; photos: Record<string, string>; lang: Lang }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(90%_80%_at_40%_20%,#fbf6ea,#e4d8c0)] p-4 sm:p-10">
      <div className="w-full max-w-2xl rounded-md p-3 shadow-[0_1px_0_rgb(255_255_255/.35)_inset,0_-3px_10px_rgb(0_0_0/.28)_inset,0_30px_50px_-18px_rgb(60_38_14/.55),0_6px_14px_rgb(60_38_14/.25)] transition-colors duration-500 sm:p-5" style={{ backgroundColor: box }}>
        <div className="grid grid-cols-3 gap-2.5 rounded-sm bg-[#e9ddc6] p-2.5 shadow-[inset_0_3px_12px_rgb(60_38_14/.5)] sm:gap-4 sm:p-4">{picks.map((id, i) => { const x = ITRAS.find((y) => y.id === id)!; return (
          <button key={i} type="button" aria-pressed={i === at} aria-label={`${t(lang).studio.slot} ${i + 1}: ${x[lang]}`} onClick={() => onPick(i)} className={`arch relative aspect-[3/5] bg-[#efe9dc] transition-shadow duration-300 ${i === at ? "shadow-[0_0_0_3px_var(--sk-gulal)]" : "shadow-[inset_0_4px_14px_rgb(60_38_14/.4)]"}`}>
            {photos[x.piece] ? <Image key={id} src={photos[x.piece]} alt="" fill sizes="(max-width: 640px) 70vw, 420px" className="pop-in scale-128 object-cover" /> : <span className="absolute inset-x-[30%] top-[34%] bottom-[14%] rounded-md" style={{ background: x.c }} />}
            <span aria-hidden className="absolute inset-0 shadow-[inset_0_6px_16px_rgb(60_38_14/.38)]" />
          </button>); })}</div>
      </div>
    </div>
  );
}

export function Studio({ kind, product, lang, title, photos = {} }: { kind: Kind; product: Product | null; lang: Lang; title: string; /** Photographs of the itras, by the slug of the piece. */ photos?: Record<string, string> }) {
  const d = t(lang).studio, pd = t(lang).product, add = useStore((s) => s.add), tell = useStore((s) => s.tell), [live, setLive] = useState(false);
  const [m, setM] = useState({ bead: "tulsi", spacer: "brass", tassel: "gulal", count: 54 as MalaSpec["count"] }), [strung, setStrung] = useState(0);
  const [k, setK] = useState({ shriji: "lal", thakurji: "peet", zari: "gold" }), [g, setG] = useState({ box: "tamal", scents: ["gulab", "khus", "chandan"] }), [slot, setSlot] = useState(0);
  const [vi, setVi] = useState(() => Math.max(0, product?.variants.findIndex((x) => x.inStock) ?? 0)), v = product?.variants[kind === "mala" ? Math.max(0, product.variants.findIndex((x) => x.name.includes(String(m.count)))) : vi];
  const run = useRef(0);
  const string = () => { cancelAnimationFrame(run.current); if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setStrung(1); const from = performance.now(); const step = (now: number) => { const p = Math.min(1, (now - from) / 2400); setStrung(1 - (1 - p) ** 2); if (p < 1) run.current = requestAnimationFrame(step); }; run.current = requestAnimationFrame(step); };
  useEffect(() => () => cancelAnimationFrame(run.current), []);
  const bead = by(BEADS, m.bead), spacer = by(SPACERS, m.spacer), name = (l: readonly Sw[], id: string) => by(l, id)[lang];
  const design = kind === "mala" ? m : kind === "poshak" ? k : g;
  const words = kind === "mala" ? [name(BEADS, m.bead), name(SPACERS, m.spacer), name(THREADS, m.tassel)] : kind === "poshak" ? [name(CLOTHS, k.shriji), name(CLOTHS, k.thakurji), name(ZARI, k.zari)] : g.scents.map((s) => name(ITRAS as unknown as Sw[], s));
  const put = () => { if (!product || !v) return; add({ sku: v.sku, quantity: 1, customization: { kind, ...design } }); tell({ name: product.name, variant: words.join(", "), image: product.images[0]?.url, price: v.price }); };
  const buy = product && v && <><span className="text-2xl font-semibold tabular-nums lg:text-3xl">{inr(v.price)}</span><button className="btn btn-main flex-1" disabled={!v.inStock} onClick={put}>{v.inStock ? pd.add : pd.out}</button></>;
  return (
    <div className="grid lg:grid-cols-[1.35fr_1fr]">
      <div className="sticky top-[4.5rem] z-1 h-[44svh] min-h-76 overflow-hidden bg-[#efe8da] lg:h-[calc(100svh-4.5rem)]">
        {kind === "mala" && <><div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_80%_at_35%_20%,#faf5e9,#e2d6bd)]" /><div className={`absolute inset-0 cursor-grab touch-pan-y transition-opacity duration-700 active:cursor-grabbing ${live ? "" : "opacity-0"}`}><MalaStage spec={{ bead: bead.c, look: bead.look, spacer: spacer.c, metal: spacer.metal, tassel: by(THREADS, m.tassel).c, count: m.count }} strung={strung} onReady={() => { setLive(true); string(); }} /></div>{live && <p className="hint pointer-events-none absolute inset-x-0 bottom-3 text-center text-[.98rem] text-soft"><span className="rounded-full bg-makhan/90 px-4 py-1.5">{pd.drag}</span></p>}</>}
        {kind === "poshak" && <PoshakPhoto alt={`${title}: ${words.join(", ")}`} parts={[["shriji", by(CLOTHS, k.shriji).c], ["thakurji", by(CLOTHS, k.thakurji).c], ["zari", by(ZARI, k.zari).c]]} />}
        {kind === "gift-set" && <GiftBox box={by(BOXES, g.box).c} picks={g.scents} at={slot} onPick={setSlot} photos={photos} lang={lang} />}
      </div>
      <div className="flex flex-col gap-5 px-5 pt-7 pb-10 sm:px-10 lg:self-center lg:px-14">
        <div><h1 className="t-page">{title}</h1><p className="mt-1 text-lg text-soft">{kind === "mala" ? d.malaSub : kind === "poshak" ? d.live : d.boxNote}</p></div>
        {kind === "mala" && <>
          <Swatches legend={d.bead} list={BEADS} value={m.bead} lang={lang} onChange={(x) => setM({ ...m, bead: x })} />
          <fieldset><legend className="mb-2 font-semibold">{d.count}</legend><div className="flex gap-2">{([27, 54, 108] as const).map((n) => <label key={n} className={`grid min-h-12 min-w-16 cursor-pointer place-items-center rounded-full border-[1.5px] px-5 font-semibold tabular-nums transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gulal ${m.count === n ? "border-tamal bg-tamal text-white" : "border-ink/22 hover:border-ink"}`}><input type="radio" name="count" className="sr-only" checked={m.count === n} onChange={() => setM({ ...m, count: n })} />{n}</label>)}</div></fieldset>
          <Swatches legend={d.spacer} list={SPACERS} value={m.spacer} lang={lang} onChange={(x) => setM({ ...m, spacer: x })} />
          <Swatches legend={d.tassel} list={THREADS} value={m.tassel} lang={lang} onChange={(x) => setM({ ...m, tassel: x })} />
          <button type="button" onClick={string} className="link min-h-11 self-start">{d.string}</button>
        </>}
        {kind === "poshak" && <>
          <Swatches legend={d.shriji} list={CLOTHS} value={k.shriji} lang={lang} onChange={(x) => setK({ ...k, shriji: x })} />
          <Swatches legend={d.thakurji} list={CLOTHS} value={k.thakurji} lang={lang} onChange={(x) => setK({ ...k, thakurji: x })} />
          <Swatches legend={d.zari} list={ZARI} value={k.zari} lang={lang} onChange={(x) => setK({ ...k, zari: x })} />
          {product && product.variants.length > 1 && <label className="font-semibold">{d.size}<select className="field mt-1.5 font-normal" value={vi} onChange={(e) => setVi(+e.target.value)}>{product.variants.map((x, i) => <option key={x.sku} value={i} disabled={!x.inStock}>{x.name}, {inr(x.price)}</option>)}</select></label>}
        </>}
        {kind === "gift-set" && <>
          <div role="group" aria-label={d.three}><p className="mb-2 font-semibold">{d.slot} {slot + 1}: <span className="font-normal">{ITRAS.find((x) => x.id === g.scents[slot])![lang]}</span></p><ul className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">{ITRAS.map((x) => <li key={x.id}><button type="button" aria-pressed={g.scents[slot] === x.id} onClick={() => { setG({ ...g, scents: g.scents.map((s, i) => (i === slot ? x.id : s)) }); setSlot((slot + 1) % 3); }} className="flex min-h-13 w-full items-center gap-2 rounded-sm border-[1.5px] border-ink/20 px-2.5 text-left leading-tight aria-pressed:border-tamal aria-pressed:bg-white aria-pressed:font-semibold"><span aria-hidden className="size-5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/.15)]" style={{ background: x.c }} />{x[lang]}</button></li>)}</ul></div>
          <Swatches legend={d.box} list={BOXES} value={g.box} lang={lang} onChange={(x) => setG({ ...g, box: x })} />
        </>}
        <div className="flex items-center gap-5 max-lg:hidden">{buy}</div>
      </div>
      {buy && <div className="buybar lg:hidden">{buy}</div>}
    </div>
  );
}
