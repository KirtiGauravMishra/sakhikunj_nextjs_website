"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { href, inr, t, type Lang } from "@/i18n";
import { useStore } from "@/lib/store";
import type { Quote } from "@/lib/types";

/** How far the bag is from free delivery. */
export function FreeLine({ q, lang }: { q: Pick<Quote, "subtotal" | "discount" | "shipping" | "freeShippingAbove">; lang: Lang }) {
  const d = t(lang).bag, left = q.freeShippingAbove - (q.subtotal - q.discount);
  if (!q.freeShippingAbove) return null;
  const done = q.shipping === 0;
  return (
    <div><p className="font-semibold">{done ? d.freeDone : d.freeLeft(inr(Math.max(1, left)))}</p>
      <span aria-hidden className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ink/12"><span className="block h-full rounded-full bg-gaur transition-[width] duration-900 ease-kunj" style={{ width: `${done ? 100 : Math.min(98, Math.max(4, (1 - left / q.freeShippingAbove) * 100))}%` }} /></span>
    </div>
  );
}

/** Opens when a piece goes into the bag: what went in, and the two ways on. */
export function BagSheet({ lang }: { lang: Lang }) {
  const d = t(lang), note = useStore((s) => s.note), tell = useStore((s) => s.tell), items = useStore((s) => s.items), box = useRef<HTMLDialogElement>(null), [q, setQ] = useState<Quote | null>(null);
  useEffect(() => {
    if (!note) { box.current?.close(); return; }
    if (!box.current!.open) box.current!.showModal();
    const c = new AbortController(); setQ(null);
    fetch("/api/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items, lang }), signal: c.signal }).then((r) => (r.ok ? r.json() : null)).then(setQ).catch(() => {});
    return () => c.abort();
  }, [note]); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => tell(null);
  return (
    <dialog ref={box} className="drawer" aria-label={d.product.added} onClose={close} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      {note && <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6">
        <div className="flex items-center justify-between gap-4"><p className="t-card text-gulal" role="status">{d.product.added}</p><button type="button" onClick={close} aria-label={d.nav.close} className="-mr-2 grid size-11 place-items-center"><svg width="18" height="18" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3l16 16M19 3L3 19" /></svg></button></div>
        <div className="mt-2 flex items-center gap-4"><span className="arch relative h-26 w-21 shrink-0 bg-kamal/50">{note.image && <Image src={note.image} alt="" fill sizes="90px" className="object-cover" />}</span><span><span className="t-name block">{note.name}</span>{note.variant && <span className="block text-soft">{note.variant}</span>}<span className="mt-1 block font-semibold tabular-nums">{inr(note.price)}</span></span></div>
        <div className="mt-5 min-h-10">{q && <FreeLine q={q} lang={lang} />}</div>
        <div className="mt-5 grid grid-cols-2 gap-3"><button type="button" onClick={close} className="btn btn-line px-3!">{d.bag.keep}</button><Link href={href(lang, "/bag")} onClick={close} className="btn btn-main px-3!">{d.product.view}{q && <span className="tabular-nums"> {inr(q.subtotal)}</span>}</Link></div>
      </div>}
    </dialog>
  );
}
