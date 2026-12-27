"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { href, inr, t, type Lang } from "@/i18n";
import { useReady, useStore } from "@/lib/store";
import type { Order, Product, Quote, Request } from "@/lib/types";
import { Grid, Photo } from "./bits";
import { FreeLine } from "./bag-sheet";
import { Petal } from "./petal";
import { STATES } from "@/data/states";

function useQuote(lang: Lang) {
  const items = useStore((s) => s.items), ready = useReady(), code = useStore((s) => s.coupon), setCode = useStore((s) => s.setCoupon), [q, setQ] = useState<Quote | null>(null), [bad, setBad] = useState(false), [n, again] = useState(0);
  useEffect(() => {
    if (!ready || !items.length) return;
    const c = new AbortController(); setBad(false);
    fetch("/api/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items, couponCode: code, lang }), signal: c.signal }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setQ).catch(() => { if (!c.signal.aborted) setBad(true); });
    return () => c.abort();
  }, [items, code, lang, ready, n]);
  return { items, ready, q, bad, setCode, retry: useCallback(() => again((x) => x + 1), []) };
}

function Totals({ q, lang }: { q: Quote | Order; lang: Lang }) {
  const d = t(lang).bag;
  return <dl className="space-y-2 tabular-nums"><div className="flex justify-between"><dt>{d.subtotal}</dt><dd>{inr(q.subtotal)}</dd></div>{q.discount > 0 && <div className="flex justify-between text-gulal"><dt>{d.discount}</dt><dd>-{inr(q.discount)}</dd></div>}<div className="flex justify-between"><dt>{d.shipping}</dt><dd>{q.shipping ? inr(q.shipping) : d.free}</dd></div><div className="flex justify-between border-t border-ink/20 pt-3 text-2xl font-semibold"><dt>{d.total}</dt><dd>{inr(q.total)}</dd></div></dl>;
}
const Shell = ({ title, children }: { title: string; children: React.ReactNode }) => <div className="wrap min-h-[70svh] pt-26 pb-24 md:pt-34"><h1 className="t-page mb-6 md:mb-10">{title}</h1>{children}</div>;
/** Nothing to list: a quiet place in the grove with one way on. */
function Empty({ lang, text, cta }: { lang: Lang; text?: string; cta?: string }) { const d = t(lang).bag; return <div className="scene-tile flex min-h-[26rem] items-end"><Image src="/kunj/pravesh/photo.webp" alt="" fill sizes="(max-width: 1360px) 100vw, 1320px" className="framed object-cover" /><div className="relative z-1 p-7 md:p-12"><p className="t-sec mb-6 max-w-xl">{text ?? d.empty}</p><Link className="btn btn-gold" href={href(lang, "/shop")}>{cta ?? d.emptyCta}</Link></div></div>; }
const Panel = ({ children }: { children: React.ReactNode }) => <aside className="self-start rounded-lg bg-white p-6 sm:p-8 lg:sticky lg:top-28">{children}</aside>;

export function Bag({ lang }: { lang: Lang }) {
  const d = t(lang).bag, { items, ready, q, bad, setCode, retry } = useQuote(lang), qty = useStore((s) => s.qty);
  if (!ready) return <Shell title={d.title}>{null}</Shell>;
  if (!items.length) return <Shell title={d.title}><Empty lang={lang} /></Shell>;
  return (
    <Shell title={d.title}>
      {bad && <p role="alert" className="mb-6">{d.error} <button className="font-semibold text-gulal underline" onClick={retry}>{d.retry}</button></p>}
      <div className="grid gap-8 lg:gap-14 lg:grid-cols-[1.7fr_1fr]">
        <ul className="divide-y divide-ink/12 border-y border-ink/12">{items.map((it, i) => {
          const l = q?.lines.find((x) => x.sku === it.sku); if (!l) return <li key={i} className="h-36 animate-pulse" />;
          return (
            <li key={i} className="flex gap-4 py-5 sm:gap-6">
              <div className="relative h-34 w-27 shrink-0 overflow-hidden rounded-t-full rounded-b-sm bg-kamal/50 sm:h-44 sm:w-35"><Photo url={l.imageUrl} alt="" sizes="140px" /></div>
              <div className="flex flex-1 flex-col"><h2 className="t-name">{l.name}</h2><p className="text-soft">{l.variantName}{it.customization ? `, ${d.custom}` : ""}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-5"><div className="flex items-center rounded-full border border-ink/25"><button className="size-11 text-xl" aria-label={d.less} onClick={() => qty(i, it.quantity - 1)}>−</button><span className="w-6 text-center tabular-nums">{it.quantity}</span><button className="size-11 text-xl" aria-label={d.more} onClick={() => qty(i, it.quantity + 1)}>+</button></div><button className="py-2 text-soft underline underline-offset-4" onClick={() => qty(i, 0)}>{d.remove}</button></div></div>
              <p className="text-lg font-semibold tabular-nums">{inr(l.unitPrice * it.quantity)}</p>
            </li>);
        })}</ul>
        <Panel>
          {q && <div className="mb-6"><FreeLine q={q} lang={lang} /></div>}
          {q && <Totals q={q} lang={lang} />}
          <details className="mt-5 border-t border-ink/12 pt-2" open={!!q?.coupon || undefined}><summary className="flex min-h-11 items-center font-semibold text-gulal">{d.haveCode}</summary>
            <form className="mt-2 flex items-end gap-2" onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setCode(String(new FormData(e.currentTarget).get("code") ?? "").trim()); }}><label className="flex-1"><span className="mb-1 block">{d.coupon}</span><input name="code" className="field uppercase" autoComplete="off" autoCapitalize="characters" /></label><button className="btn btn-line px-5!">{d.apply}</button></form>
            {q?.coupon && <p role="status" className={`mt-3 font-semibold ${q.coupon.applied ? "text-[#1f6b4a]" : "text-gulal-deep"}`}>{q.coupon.message}</p>}
          </details>
          <Link href={href(lang, "/checkout")} className="btn btn-main mt-7 w-full max-lg:hidden!">{d.checkout}</Link>
          <p className="mt-4 text-center text-soft">{t(lang).checkout.cod}</p>
        </Panel>
        {q && <div className="buybar lg:hidden"><span className="text-2xl font-semibold tabular-nums">{inr(q.total)}</span><Link href={href(lang, "/checkout")} className="btn btn-main flex-1">{d.checkout}</Link></div>}
      </div>
    </Shell>
  );
}

export function Checkout({ lang }: { lang: Lang }) {
  const d = t(lang).checkout, { items, ready, q, bad, retry } = useQuote(lang), clear = useStore((s) => s.clear), [st, set] = useState<"" | "busy" | "bad">(""), [order, setOrder] = useState<Order | null>(null);
  // One id per checkout: pressing twice, or retrying after a lost connection, never makes a second order.
  const [requestId] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : undefined));
  if (order) return <Shell title={d.done}><div className="scene-tile flex min-h-[26rem] items-end"><Image src="/kunj/shringar/photo.webp" alt="" fill sizes="(max-width: 1360px) 100vw, 1320px" className="framed object-cover" /><div className="relative z-1 p-7 md:p-12"><p className="text-lg">{d.number}</p><strong className="t-sec block  text-gaur">{order.number}</strong><p className="mt-2 mb-7 max-w-md text-lg">{d.keep}</p><Link className="btn btn-gold" href={href(lang, "/track")}>{t(lang).nav.track}</Link></div></div></Shell>;
  if (!ready) return <Shell title={d.title}>{null}</Shell>;
  if (!items.length) return <Shell title={d.title}><Empty lang={lang} /></Shell>;
  async function place(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); set("busy");
    const f = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim() || undefined]));
    const body = { requestId, items, ...(q?.coupon?.applied ? { couponCode: q.coupon.code } : {}), contact: { name: f.name, phone: f.phone, email: f.email }, address: { line1: f.line1, line2: f.line2, city: f.city, state: f.state, pincode: f.pincode }, notes: f.notes };
    const r = await fetch(`/api/sk/orders?lang=${lang}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    if (!r?.ok) return set("bad");
    setOrder(await r.json()); clear(); scrollTo(0, 0);
  }
  const F = ({ n, l, c = "", ...p }: { n: string; l: string; c?: string } & React.InputHTMLAttributes<HTMLInputElement>) => <label className={c}><span className="mb-1 block">{l}</span><input className="field" name={n} {...p} /></label>;
  return (
    <Shell title={d.title}>
      <form onSubmit={place} className="grid gap-10 lg:gap-14 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-10">
          <fieldset><legend className="t-card mb-4">{d.who}</legend><div className="grid gap-4 sm:grid-cols-2">{F({ n: "name", l: d.name, autoComplete: "name", required: true })}{F({ n: "phone", l: d.phone, type: "tel", inputMode: "tel", autoComplete: "tel", pattern: "[+0-9 \\-]{10,15}", required: true })}{F({ n: "email", l: d.email, type: "email", autoComplete: "email", c: "sm:col-span-2" })}</div></fieldset>
          <fieldset><legend className="t-card mb-4">{d.where}</legend><div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4">{F({ n: "pincode", l: d.pin, inputMode: "numeric", pattern: "[1-9][0-9]{5}", autoComplete: "postal-code", required: true })}{F({ n: "city", l: d.city, autoComplete: "address-level2", required: true })}{F({ n: "line1", l: d.line1, autoComplete: "address-line1", required: true, c: "col-span-2" })}{F({ n: "line2", l: d.line2, autoComplete: "address-line2", c: "col-span-2" })}<label className="col-span-2 sm:col-span-1"><span className="mb-1 block">{d.state}</span><select className="field" name="state" autoComplete="address-level1" required defaultValue=""><option value="" disabled>{d.pickState}</option>{STATES.map(([en, hi]) => <option key={en} value={en}>{lang === "hi" ? hi : en}</option>)}</select></label>{F({ n: "notes", l: d.notes, c: "col-span-2 sm:col-span-1" })}</div></fieldset>
        </div>
        <Panel>
          <h2 className="t-card mb-4">{d.bag}</h2>
          {bad && <p role="alert" className="mb-4">{t(lang).bag.error} <button type="button" className="font-semibold text-gulal underline" onClick={retry}>{t(lang).bag.retry}</button></p>}
          {q && <><ul className="mb-6 space-y-4 border-b border-ink/15 pb-6">{q.lines.map((l, i) => <li key={i} className="flex items-center gap-4"><span className="relative h-18 w-14 shrink-0 overflow-hidden rounded-t-full rounded-b-sm bg-kamal/50"><Photo url={l.imageUrl} alt="" sizes="60px" /></span><span className="flex-1 leading-snug"><span className="block font-semibold">{l.name}</span><span className="text-soft">{l.variantName} × {l.quantity}</span></span><span className="tabular-nums">{inr(l.lineTotal)}</span></li>)}</ul><Totals q={q} lang={lang} /></>}
          <p className="mt-6">{q && !q.canCheckout ? d.closed : d.cod}</p>
          <button className="btn btn-main mt-4 w-full" disabled={!q?.canCheckout || st === "busy"}>{st === "busy" ? d.placing : d.place}</button>
          {st === "bad" && <p role="alert" className="mt-3">{d.failed}</p>}
        </Panel>
      </form>
    </Shell>
  );
}

const STEPS = ["placed", "confirmed", "packed", "shipped", "delivered"] as const;
/** The steps an order still has to take. A cancelled or returned order has none. */
const ahead = (seen: string[]) => { const last = seen[seen.length - 1]; return last === "cancelled" || last === "returned" ? [] : STEPS.slice(Math.max(...seen.map((x) => STEPS.indexOf(x as (typeof STEPS)[number]))) + 1); };

export function Track({ lang }: { lang: Lang }) {
  const d = t(lang).track, [o, setO] = useState<Order | null>(null), [rq, setRq] = useState<Request | null>(null), [msg, setMsg] = useState("");
  async function find(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg(""); setO(null); setRq(null);
    const f = new FormData(e.currentTarget), number = String(f.get("number")).trim().toUpperCase(), ask = /^(YT|SV)-/.test(number);
    const r = await fetch(`/api/sk/${ask ? "requests" : "orders"}/track?lang=${lang}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ number, phone: String(f.get("phone")).trim() }) }).catch(() => null);
    if (r?.ok) { if (ask) setRq(await r.json()); else setO(await r.json()); } else setMsg(r && r.headers.get("content-type")?.includes("json") ? d.none : d.soon);
  }
  return (
    <Shell title={d.title}>
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20"><form onSubmit={find} className="grid content-start gap-4 self-start rounded-lg bg-white p-6 sm:p-8"><label><span className="mb-1 block">{d.number}</span><input className="field" name="number" required placeholder="SK-26-… / YT-26-… / SV-26-…" /></label><label><span className="mb-1 block">{t(lang).checkout.phone}</span><input className="field" name="phone" type="tel" required /></label><button className="btn btn-main justify-self-start">{d.go}</button></form>
      <div role="status">{!msg && !o && !rq && <div className="scene-tile h-72 lg:h-[26rem]"><Image src="/kunj/divya-darshan/photo.webp" alt="" fill sizes="(max-width: 1024px) 100vw, 700px" className="framed object-cover" /></div>}{msg && <p className="text-lg">{msg}</p>}{o && <div className="max-w-2xl"><p className="text-2xl font-semibold">{o.number}</p><ol className="path my-8">{o.timeline.map((s, i) => <li key={i}><Petal /><p className="t-card">{d.status[s.status as keyof typeof d.status] ?? s.status}</p><p className="text-soft">{new Date(s.at).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>{s.note && <p>{s.note}</p>}</li>)}{ahead(o.timeline.map((s) => s.status)).map((s) => <li key={s}><Petal done={false} /><p className="t-card text-soft">{d.status[s]}</p></li>)}</ol><div className="rounded-lg bg-white p-6 sm:p-8"><Totals q={o} lang={lang} /></div></div>}{rq && <div className="max-w-2xl"><p className="text-2xl font-semibold">{rq.item.name}</p><p className="mt-1 text-lg">{rq.number}, {d.status[rq.status as keyof typeof d.status] ?? rq.status}{rq.amount ? `, ${inr(rq.amount)}` : ""}</p><ol className="path mt-8">{rq.updates.map((u, i) => <li key={i}><Petal /><p className="text-soft">{new Date(u.at).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { dateStyle: "medium" })}</p>{u.note && <p className="text-lg">{u.note}</p>}{u.videoUrl && <a className="font-semibold text-gulal underline underline-offset-4" href={u.videoUrl} target="_blank" rel="noopener noreferrer">{d.video}</a>}</li>)}</ol></div>}</div></div>
    </Shell>
  );
}

export function Saved({ lang }: { lang: Lang }) {
  const ready = useReady(), saved = useStore((s) => s.saved), d = t(lang).saved, [found, setFound] = useState<Product[] | null>(null), first = useRef(saved);
  useEffect(() => { if (!ready) return; first.current = useStore.getState().saved; if (!first.current.length) return setFound([]); fetch(`/api/pieces?lang=${lang}&slugs=${first.current.join(",")}`).then((r) => (r.ok ? r.json() : [])).then(setFound).catch(() => setFound([])); }, [ready, lang]);
  const list = (found ?? []).filter((p) => saved.includes(p.slug));
  return <Shell title={d.title}>{ready && found && (list.length ? <Grid items={list} lang={lang} /> : <Empty lang={lang} text={d.empty} cta={t(lang).home.all} />)}</Shell>;
}
