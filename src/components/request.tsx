"use client";
import { useState, type FormEvent } from "react";
import { inr, t, type Lang } from "@/i18n";
import type { Request, Seva, Yatra } from "@/lib/types";

/** Asks for a yatra or a seva. No money is taken here: the team confirms each request by phone. */
export function RequestForm({ kind, slug, lang, options = [], customFrom, by, departures = [] }: { kind: "yatra" | "seva"; slug: string; lang: Lang; options?: Seva["options"]; customFrom?: number | null; by?: Seva["by"]; departures?: Yatra["departures"] }) {
  const d = t(lang).request, l = t(lang).lead, [st, set] = useState<"" | "busy" | "bad">(""), [done, setDone] = useState<Request | null>(null), [pick, setPick] = useState(options[0]?.key ?? (customFrom ? "own" : ""));
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); set("busy");
    const f = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()]).filter(([, v]) => v)) as Record<string, string>;
    const body = { kind, slug, contact: { name: f.name, phone: f.phone }, ...(f.people && { people: Number(f.people) }), ...(f.date && { date: f.date }), ...(pick && (pick === "own" ? { amount: Number(f.amount) } : { optionKey: pick })), ...(f.inNameOf && { inNameOf: f.inNameOf }), ...(f.message && { message: f.message }) };
    const r = await fetch("/api/sk/requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    if (r?.ok) setDone(await r.json()); else set("bad");
  }
  if (done) return <div role="status"><p className="font-display text-2xl">{d.ok}</p><p className="mt-3 text-lg">{d.number}: <strong>{done.number}</strong></p><p className="mt-2">{d.keep}</p></div>;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form onSubmit={send} className="space-y-4">
      {(options.length > 0 || customFrom) && <fieldset><legend className="mb-2">{d.choose}</legend><div className="space-y-2">
        {[...options, ...(customFrom ? [{ key: "own", name: d.own, amount: 0 }] : [])].map((o) => <label key={o.key} className={`flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-sm border-[1.5px] px-4 py-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gaur ${pick === o.key ? "border-gaur bg-white/10" : "border-white/35"}`}><span><input type="radio" name="option" className="sr-only" checked={pick === o.key} onChange={() => setPick(o.key)} />{o.name}</span>{o.amount > 0 && <span className="font-semibold tabular-nums">{inr(o.amount)}</span>}</label>)}
      </div></fieldset>}
      {pick === "own" && <label className="block"><span className="mb-1 block">{d.amount(inr(customFrom!))}</span><input className="field" name="amount" type="number" inputMode="numeric" min={customFrom!} required /></label>}
      <label className="block"><span className="mb-1 block">{l.name}</span><input className="field" name="name" autoComplete="name" required minLength={2} maxLength={80} /></label>
      <label className="block"><span className="mb-1 block">{l.phone}</span><input className="field" name="phone" type="tel" inputMode="tel" autoComplete="tel" pattern="[+0-9 \-]{10,15}" required /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        {(kind === "yatra" || by === "tan") && <label className="block"><span className="mb-1 block">{d.people}</span><input className="field" name="people" type="number" inputMode="numeric" min={1} max={200} defaultValue={2} required /></label>}
        <label className="block"><span className="mb-1 block">{d.date}</span>{departures.length ? <select className="field" name="date">{departures.map((x) => <option key={x.date} value={x.date.slice(0, 10)}>{new Date(x.date).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" })}</option>)}</select> : <input className="field" name="date" type="date" min={today} suppressHydrationWarning />}</label>
      </div>
      {kind === "seva" && <label className="block"><span className="mb-1 block">{d.inName}</span><input className="field" name="inNameOf" maxLength={120} /></label>}
      <label className="block"><span className="mb-1 block">{d.message}</span><textarea className="field" name="message" rows={3} maxLength={1000} /></label>
      <button className="btn btn-gold w-full" disabled={st === "busy"}>{d.send}</button>
      {st === "bad" && <p role="alert">{d.bad}</p>}
    </form>
  );
}
