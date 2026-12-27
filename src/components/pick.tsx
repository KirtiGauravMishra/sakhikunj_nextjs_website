"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Scene, View } from "@/data/scenes";
import { href, inr, t, type Lang } from "@/i18n";
import { useStore } from "@/lib/store";
import { Poster } from "./poster";

type Item = { slug: string; name: string; price: number; sku: string; image: string };
/** Where the big brass pot stands in the picture of the bhog kunj, from its top left. */
const POT = { wide: [0.43, 0.565], tall: [0.37, 0.6] } as const;
const DROP = [22, 9, 21, 13, 25, 7];

/** Bhog hanging in the mango tree. Touch a piece and it falls into the brass pot, which is the bag. */
export function PickBhog({ items, scene, lang }: { items: Item[]; scene: Scene; lang: Lang }) {
  const d = t(lang), add = useStore((s) => s.add), box = useRef<HTMLDivElement>(null), glow = useRef<HTMLSpanElement>(null), [last, setLast] = useState<{ name: string; n: number }>();
  function pick(it: Item, from: HTMLElement) {
    add({ sku: it.sku, quantity: 1 });
    setLast((x) => ({ name: it.name, n: (x?.n ?? 0) + 1 }));
    const b = box.current!, r = b.getBoundingClientRect(), f = from.getBoundingClientRect();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The picture is cropped to fill the box, so find where the pot ends up.
    const upright = innerWidth <= innerHeight && !!scene.tall, v: View = upright ? scene.tall! : scene.wide, w = Math.max(r.width, r.height * v.aspect), h = w / v.aspect;
    const [px, py] = POT[upright ? "tall" : "wide"], x = r.width / 2 + (px - scene.wide.focus[0]) * w + (scene.wide.focus[0] - 0.5) * r.width, y = r.height * scene.wide.focus[1] + (py - scene.wide.focus[1]) * h;
    const c = from.cloneNode(true) as HTMLElement, cx = f.left - r.left, cy = f.top - r.top;
    c.setAttribute("aria-hidden", "true");
    Object.assign(c.style, { position: "absolute", left: `${cx}px`, top: `${cy}px`, width: `${f.width}px`, height: `${f.height}px`, margin: "0", pointerEvents: "none", zIndex: "5" });
    b.append(c);
    const dx = x - cx - f.width / 2, dy = y - cy - f.height / 2;
    c.animate([{ transform: "none" }, { transform: `translate(${dx * 0.35}px, ${Math.min(-14, dy * 0.12)}px) rotate(14deg) scale(.94)`, offset: 0.32, easing: "cubic-bezier(.5,0,.9,.55)" }, { transform: `translate(${dx}px, ${dy}px) rotate(70deg) scale(.22)`, opacity: 1, offset: 0.97 }, { transform: `translate(${dx}px, ${dy + 8}px) rotate(74deg) scale(.16)`, opacity: 0 }], { duration: 950, easing: "ease-out" }).finished.finally(() => {
      c.remove();
      Object.assign(glow.current!.style, { left: `${x}px`, top: `${y}px` });
      glow.current!.animate([{ opacity: 0, transform: "translate(-50%,-50%) scale(.3)" }, { opacity: 0.95, offset: 0.25 }, { opacity: 0, transform: "translate(-50%,-70%) scale(1.5)" }], { duration: 900, easing: "ease-out" });
    });
    from.animate([{ opacity: 0, transform: "translateY(-26px) scale(.8)" }, { opacity: 0, transform: "translateY(-26px) scale(.8)", offset: 0.6 }, { opacity: 1, transform: "none" }], { duration: 1500, easing: "ease-out" });
  }
  return (
    <section id="pick" className="pt-20 md:pt-28">
      <div className="wrap mb-8"><h2 className="text-[clamp(2.2rem,4.6vw,3.8rem)]">{d.pick.title}</h2><p className="mt-2 max-w-xl text-lg text-soft">{d.pick.sub}</p></div>
      <div ref={box} className="relative h-[86svh] max-h-[62rem] min-h-[36rem] overflow-hidden bg-tamal text-white">
        <Poster scene={scene} lazy />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(#0f2d2e99,transparent_34%,transparent_66%,#0f2d2ee6)]" />
        <span ref={glow} aria-hidden className="pointer-events-none absolute size-44 rounded-full bg-[radial-gradient(#ffe2a8cc,#ffc45a55_40%,transparent_70%)] opacity-0" />
        <ul className="wrap relative flex justify-around gap-2">{items.map((it, i) => (
          <li key={it.slug} className={`sway flex w-24 flex-col items-center md:w-36 ${i > 2 ? "max-md:hidden" : ""}`} style={{ animationDelay: `${i * -1.3}s` }}>
            <span aria-hidden className="w-[3px] rounded bg-[repeating-linear-gradient(115deg,#c9a56a_0_3px,#7d5f33_3px_6px)]" style={{ height: `calc(4.5rem + ${DROP[i % DROP.length]}svh * .55)` }} />
            <button type="button" onClick={(e) => pick(it, e.currentTarget.querySelector("span")!)} aria-label={d.pick.add(it.name)} className="group grid justify-items-center gap-2 text-center">
              <span className="relative block size-22 overflow-hidden rounded-full border-[3px] border-[#d9b36c] shadow-[0_14px_30px_#0008] transition-transform duration-300 group-hover:scale-108 group-active:scale-95 md:size-32"><Image src={it.image} alt="" fill sizes="140px" className="object-cover" /></span>
              <span className="leading-tight font-semibold [text-shadow:0_1px_8px_#000c]">{it.name}<br /><span className="tabular-nums">{inr(it.price)}</span></span>
            </button>
          </li>
        ))}</ul>
        <p role="status" className="wrap absolute inset-x-0 bottom-6 flex min-h-12 flex-wrap items-center gap-x-5 gap-y-2 text-lg md:bottom-9 md:text-xl">{last ? <><span>{d.pick.fell(last.name)}</span><Link href={href(lang, "/bag")} className="btn btn-gold">{d.product.view}</Link></> : d.pick.hint}</p>
      </div>
    </section>
  );
}
