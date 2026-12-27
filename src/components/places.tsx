import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Crumbs, Grid, Shelf, picks, Ld, Photo } from "@/components/bits";
import { AskBar } from "./client";
import { Petal } from "./petal";
import { NextKunj, SubKunjs } from "./tiles";
import { Poster } from "@/components/poster";
import { LeadForm } from "@/components/client";
import { RequestForm } from "@/components/request";
import type { Scene as Place } from "@/data/scenes";
import { href, inr, t, type Lang } from "@/i18n";
import { getGranths, getProduct, getProducts, getScene, getSevas, getYatras, placesOf } from "@/lib/api";
import { bookLd, crumbsLd, listLd, tripLd } from "@/lib/seo";
import type { Chapter, Granth, Seva, SubBrand, SubKunj, Yatra } from "@/lib/types";

type Entry = Yatra | Seva | Granth;
export const pathOf = (x: { slug: string; subBrand: { slug: string } }) => `/${x.subBrand.slug}/${x.slug}`;

/** The opening of every page inside a kunj: its own picture, edge to edge. */
export function Scene({ lang, trail, title, line, image, scene, low, framed, children }: { lang: Lang; trail: [string, string][]; title: string; line: string; image?: string | null; scene: Place; /** Lists open lower, so the first of them is already in view. */ low?: boolean; /** The picture is a whole scene, not a photo. */ framed?: boolean; children?: ReactNode }) {
  return (
    <section data-dark data-hero className={`relative flex ${low ? "min-h-[56svh]" : "min-h-[78svh]"} items-end overflow-hidden bg-tamal text-white`}>
      {image ? <Image src={image} alt="" fill priority sizes="100vw" className={`object-cover ${image.includes("/kunj/") || framed ? "framed" : ""}`} /> : <Poster scene={scene} />}
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(6_22_23/.94),rgb(6_22_23/.5)_38%,rgb(6_22_23/.08)_70%)]" />
      <div className="wrap relative pt-32 pb-14 md:pb-20"><Crumbs lang={lang} items={trail} dark /><h1 className="mt-4 t-page max-w-4xl">{title}</h1><p className="mt-2 max-w-2xl font-display text-2xl text-gaur">{line}</p>{children}</div>
    </section>
  );
}

function facts(x: Entry, lang: Lang) {
  const d = t(lang);
  if ("days" in x) return [d.yatra.days(x.days, x.nights), x.onFoot ? d.yatra.foot : "", x.season, x.priceFrom ? d.yatra.from(inr(x.priceFrom)) : d.yatra.ask];
  if ("by" in x) return [d.seva.by[x.by], x.options.length ? d.seva.start(inr(Math.min(...x.options.map((o) => o.amount), x.customAmountFrom ?? Infinity))) : "", x.videoPromise ? d.seva.video : ""];
  return [x.author, x.language, x.chapters.length ? d.granth.open : ""];
}

/** Yatras, sevas and granths read as a list of names, not as goods on a shelf. */
export function Entries({ items, lang }: { items: Entry[]; lang: Lang }) {
  const photos = items.some((x) => x.images.length);
  return (
    <ul>{items.map((x) => (
      <li key={x.slug} className="border-t border-ink/15 last:border-b">
        <Link href={href(lang, pathOf(x))} className={`group grid items-center gap-x-6 gap-y-1 py-6 md:gap-x-10 ${photos ? "grid-cols-[6.5rem_1fr] md:grid-cols-[13rem_1.1fr_1fr]" : "md:grid-cols-[1.1fr_1fr]"}`}>
          {photos && <span className="relative row-span-2 aspect-square overflow-hidden rounded-md bg-tamal md:row-span-1 md:aspect-[3/2]"><Photo url={x.images[0]?.url} alt={x.images[0]?.alt ?? ""} sizes="(max-width:768px) 104px, 208px" /></span>}
          <span><span className="block font-display text-[clamp(1.7rem,2.8vw,2.4rem)] leading-tight group-hover:text-gulal">{x.name}</span><span className="mt-1 block text-lg text-soft">{x.tagline}</span></span>
          <span className="flex flex-wrap items-baseline gap-x-6 text-lg md:justify-end">{facts(x, lang).filter(Boolean).map((f) => <span key={f}>{f}</span>)}</span>
        </Link>
      </li>
    ))}</ul>
  );
}

export async function entriesOf(kunj: SubBrand, lang: Lang): Promise<Entry[]> {
  return kunj.kind === "yatra" ? getYatras(lang) : kunj.kind === "seva" ? getSevas(lang) : kunj.kind === "granth" ? getGranths(lang) : [];
}

/** A smaller kunj inside one of the eight. */
export async function SubKunjPage({ lang, kunj, inner }: { lang: Lang; kunj: SubBrand; inner: SubKunj }) {
  const d = t(lang), trail: [string, string][] = [[kunj.name, `/${kunj.slug}`], [inner.name, `/${kunj.slug}/${inner.slug}`]];
  const [items, entries] = await Promise.all([getProducts(lang, { subBrand: kunj.slug, subKunj: inner.slug }), entriesOf(kunj, lang).then((l) => l.filter((x) => x.subKunj?.slug === inner.slug))]);
  return (
    <>
      <Scene lang={lang} trail={trail} title={inner.name} line={inner.tagline} image={inner.imageUrl} framed scene={await getScene(`${kunj.slug}--${inner.slug}`, kunj.slug)} />
      <div className="wrap sec space-y-24">
        {!entries.length && !items.length && <section className="grid gap-8 rounded-lg bg-tamal p-6 text-white sm:p-10 md:grid-cols-2"><p className="max-w-md font-display text-3xl">{d.hero.soon}</p><LeadForm lang={lang} source="newsletter" interest={`${kunj.slug}/${inner.slug}`} label={d.lead.notify} /></section>}
        {entries.length > 0 && <Entries items={entries} lang={lang} />}
        {items.length > 0 && <Shelf items={picks(items)} lang={lang} title={entries.length ? d.granth.books : d.hero.now} line={d.shop.count(items.length)} eager={!entries.length} />}
        <nav aria-label={kunj.name}><h2 className="t-sec mb-8">{kunj.name}</h2><SubKunjs kunj={kunj} lang={lang} skip={inner.slug} /></nav>
      </div>
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} />{items.length > 0 && <Ld data={listLd(lang, inner.name, items)} />}
    </>
  );
}

const trailOf = (x: Entry): [string, string][] => [[x.subBrand.name, `/${x.subBrand.slug}`], [x.name, pathOf(x)]];
const List = ({ title, items }: { title: string; items: string[] }) => (items.length ? <section><h2 className="t-card mb-3">{title}</h2><ul className="divide-y divide-ink/15">{items.map((x) => <li key={x} className="py-3">{x}</li>)}</ul></section> : null);
const Aside = ({ title, note, children }: { title: string; note: string; children: ReactNode }) => <aside id="ask" className="scroll-mt-24 self-start rounded-lg bg-tamal p-6 text-white sm:p-9 lg:sticky lg:top-28"><h2 className="text-3xl text-gaur">{title}</h2><p className="mt-2 mb-6">{note}</p>{children}</aside>;

export async function YatraPage({ x, lang }: { x: Yatra; lang: Lang }) {
  const d = t(lang), y = d.yatra, place = await getScene(...placesOf(x));
  return (
    <>
      <Scene lang={lang} trail={trailOf(x)} title={x.name} line={x.tagline} image={x.images[0]?.url} scene={place}>
        <p className="mt-5 flex flex-wrap gap-x-7 gap-y-1 text-lg">{facts(x, lang).filter(Boolean).map((f) => <span key={f}>{f}</span>)}</p>
      </Scene>
      <div className="wrap sec grid gap-14 lg:gap-20 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-14">
          <div><p className="max-w-prose text-xl">{x.description}</p>{x.places.length > 0 && <p className="mt-5 max-w-prose font-display text-2xl text-gulal-deep">{x.places.join(", ")}</p>}</div>
          {x.itinerary.length > 0 && <section><h2 className="t-sec mb-8">{y.plan}</h2><ol className="path">{x.itinerary.map((s, i) => <li key={i}><Petal /><p className="font-semibold text-gulal">{y.day(i + 1)}</p><h3 className="t-card mt-0.5">{s.title}</h3><p className="mt-1.5 max-w-prose text-lg">{s.text}</p></li>)}</ol></section>}
          <div className="grid gap-10 sm:grid-cols-2"><List title={y.includes} items={x.includes} /><List title={y.excludes} items={x.excludes} /></div>
          <List title={y.know} items={x.goodToKnow} />
        </div>
        <Aside title={y.ask2} note={y.note}><RequestForm kind="yatra" slug={x.slug} lang={lang} departures={x.departures} /></Aside><AskBar label={y.ask2} />
      </div>
      <NextKunj kunj={x.subBrand} scene={await getScene(x.subBrand.slug)} lang={lang} label={d.hero.back} />
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trailOf(x)])} /><Ld data={tripLd(lang, x, place.wide.og)} />
    </>
  );
}

export async function SevaPage({ x, lang }: { x: Seva; lang: Lang }) {
  const d = t(lang), s = d.seva, place = await getScene(...placesOf(x));
  return (
    <>
      <Scene lang={lang} trail={trailOf(x)} title={x.name} line={x.tagline} image={x.images[0]?.url} scene={place}><p className="mt-5 text-lg">{[s.by[x.by], x.place].filter(Boolean).join(", ")}</p></Scene>
      <div className="wrap sec grid gap-14 lg:gap-20 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-12">
          {x.need && <p className="rounded-lg bg-kamal/60 p-6 text-xl"><strong>{s.need}</strong> {x.need.note}</p>}
          <p className="max-w-prose text-xl">{x.description}</p>
          {x.steps.length > 0 && <section><h2 className="t-sec mb-8">{s.how}</h2><ol className="path">{x.steps.map((a) => <li key={a} className="text-lg"><Petal />{a}</li>)}</ol></section>}
          {x.videoPromise && <p className="max-w-prose text-lg">{s.videoNote}</p>}
        </div>
        <Aside title={s.ask[x.by]} note={s.note}><RequestForm kind="seva" slug={x.slug} lang={lang} options={x.options} customFrom={x.customAmountFrom} by={x.by} /></Aside><AskBar label={s.ask[x.by]} />
      </div>
      <NextKunj kunj={x.subBrand} scene={await getScene(x.subBrand.slug)} lang={lang} label={d.hero.back} />
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trailOf(x)])} />
    </>
  );
}

export async function GranthPage({ x, lang }: { x: Granth; lang: Lang }) {
  const d = t(lang), g = d.granth, place = await getScene(...placesOf(x)), book = x.productSlug ? await getProduct(x.productSlug, lang) : null;
  return (
    <>
      <Scene lang={lang} trail={trailOf(x)} title={x.name} line={x.tagline} image={x.images[0]?.url} scene={place}><p className="mt-5 text-lg">{[x.author, x.language].filter(Boolean).join(", ")}</p></Scene>
      <div className="wrap sec grid gap-14 lg:gap-20 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="max-w-prose text-xl">{x.description}</p>
          <h2 className="t-sec mt-16 mb-6">{g.read}</h2>
          {x.chapters.length ? <ul>{x.chapters.map((c) => <li key={c.number} className="border-t border-ink/15"><Link className="block py-4 font-display text-2xl hover:text-gulal" href={href(lang, `${pathOf(x)}/${c.number}`)}>{g.chapter(c.number)}: {c.title}</Link></li>)}</ul> : <p className="text-lg text-soft">{g.soon}</p>}
        </div>
        {book && <div className="max-w-72"><Grid items={[book]} lang={lang} single /></div>}
      </div>
      <NextKunj kunj={x.subBrand} scene={await getScene(x.subBrand.slug)} lang={lang} label={d.hero.back} />
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trailOf(x)])} /><Ld data={bookLd(lang, x)} />
    </>
  );
}

export function ChapterPage({ x, c, lang }: { x: Granth; c: Chapter; lang: Lang }) {
  const d = t(lang), g = d.granth, trail: [string, string][] = [...trailOf(x), [g.chapter(c.number), `${pathOf(x)}/${c.number}`]];
  if (!c.verses.length) notFound();
  return (
    <article className="wrap max-w-4xl! pt-32 pb-24">
      <Crumbs lang={lang} items={trail} />
      <h1 className="mt-5 t-page">{c.title}</h1><p className="mt-2 text-xl text-soft">{x.name}, {g.chapter(c.number)}</p>
      <ol className="mt-12">{c.verses.map((v) => <li key={v.number} id={v.number} className="border-t border-ink/15 py-12 text-center"><p lang="sa" className="font-display text-[clamp(1.6rem,3.2vw,2.5rem)] leading-[1.6] whitespace-pre-line text-gulal-deep">{v.text}</p><p className="mt-3 text-soft tabular-nums">{v.number}</p><p className="mx-auto mt-6 max-w-prose text-xl">{v.meaning}</p></li>)}</ol>
      <nav className="flex justify-between gap-6 border-t border-ink/15 pt-8 text-lg font-semibold text-gulal">{c.previous ? <Link href={href(lang, `${pathOf(x)}/${c.previous}`)}>{g.chapter(c.previous)}</Link> : <span />}{c.next && <Link href={href(lang, `${pathOf(x)}/${c.next}`)}>{g.chapter(c.next)}</Link>}</nav>
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} />
    </article>
  );
}
