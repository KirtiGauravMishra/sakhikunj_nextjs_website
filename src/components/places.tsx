import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Crumbs, Grid, Shelf, picks, Ld, Photo } from "@/components/bits";
import { AskBar } from "./client";
import { Petal } from "./petal";
import { Arrow, EntryCard, EntryRail, facts, NextKunj, pathOf, SubKunjs, type Entry } from "./tiles";
import { Filtered } from "./shop";
export { pathOf };
import { Poster } from "@/components/poster";
import { LeadForm } from "@/components/client";
import { RequestForm } from "@/components/request";
import type { Scene as Place } from "@/data/scenes";
import { href, inr, t, type Lang } from "@/i18n";
import { getGranths, getProduct, getProducts, getScene, getSevas, getYatras, placesOf } from "@/lib/api";
import { bookLd, crumbsLd, listLd, tripLd } from "@/lib/seo";
import type { Chapter, Granth, Seva, SubBrand, SubKunj, Yatra } from "@/lib/types";

/** The opening of every page inside a kunj: its own picture, edge to edge. */
export function Scene({ lang, trail, title, line, image, scene, low, framed, children }: { lang: Lang; trail: [string, string][]; title: string; line: string; image?: string | null; scene: Place; /** Lists open lower, so the first of them is already in view. */ low?: boolean; /** The picture is a whole scene, not a photo. */ framed?: boolean; children?: ReactNode }) {
  return (
    <section data-dark data-hero className={`relative flex ${low ? "min-h-[50svh]" : "min-h-[74svh]"} items-end overflow-hidden bg-tamal text-white`}>
      {image ? <Image src={image} alt="" fill priority sizes="100vw" className={`object-cover ${image.includes("/kunj/") || framed ? "framed" : ""}`} /> : <Poster scene={scene} />}
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(6_22_23/.94),rgb(6_22_23/.62)_30%,transparent_62%)]" />
      <div className="wrap relative pt-32 pb-15 md:pb-20"><Crumbs lang={lang} items={trail} dark /><h1 className="mt-3 t-page max-w-4xl">{title}</h1><p className="t-tag mt-1.5 max-w-2xl text-gaur">{line}</p>{children}</div>
    </section>
  );
}

/** Yatras and sevas are places and acts, so they show as photographs. Granths read as a list of names. */
export function Entries({ items, lang, groups = [] }: { items: Entry[]; lang: Lang; groups?: { slug: string; name: string }[] }) {
  const all = t(lang).shop.all, row = (x: Entry, card: ReactNode) => ({ slug: x.slug, group: x.subKunj?.slug ?? "", card });
  if (!items.some((x) => "chapters" in x)) return <Filtered groups={groups} all={all} className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" items={items.map((x) => row(x, <EntryCard x={x} lang={lang} />))} />;
  return <Filtered groups={groups} all={all} className="grid gap-x-14 border-t border-ink/12 md:grid-cols-2" items={items.map((x) => row(x,
    <Link href={href(lang, pathOf(x))} className="group flex h-full items-center gap-5 border-b border-ink/12 py-4">
      <span className="arch relative h-26 w-21 shrink-0 bg-kamal/45"><Photo url={x.images[0]?.url} alt="" sizes="100px" /></span>
      <span className="flex-1"><span className="t-card block group-hover:text-gulal">{x.name}</span><span className="block leading-snug text-soft">{x.tagline}</span><span className="mt-1 flex flex-wrap gap-x-4">{facts(x, lang).map((f) => <span key={f} className={f === t(lang).granth.open ? "font-semibold text-gulal-deep" : ""}>{f}</span>)}</span></span>
    </Link>))} />;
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
      <div className="sheet"><div className="wrap space-y-20 pt-12 pb-20 md:pt-18">
        {!entries.length && !items.length && <section className="grid gap-8 rounded-lg bg-tamal p-6 text-white sm:p-10 md:grid-cols-2"><p className="t-tag max-w-md">{d.hero.soon}</p><LeadForm lang={lang} source="newsletter" interest={`${kunj.slug}/${inner.slug}`} label={d.lead.notify} /></section>}
        {entries.length > 0 && <Entries items={entries} lang={lang} />}
        {items.length > 0 && <Shelf items={picks(items)} lang={lang} title={entries.length ? d.granth.books : d.hero.now} line={d.shop.count(items.length)} eager={!entries.length} />}
        <nav aria-label={kunj.name}><h2 className="t-sec mb-8">{kunj.name}</h2><SubKunjs kunj={kunj} lang={lang} skip={inner.slug} /></nav>
      </div></div>
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} />{items.length > 0 && <Ld data={listLd(lang, inner.name, items)} />}
    </>
  );
}

/** Short facts on a scene, parted by the brand's petal. */
const Facts = ({ items }: { items: string[] }) => <ul className="mt-4 flex flex-wrap items-center gap-y-1 text-lg">{items.map((f, i) => <li key={f} className="flex items-center">{i > 0 && <span aria-hidden className="mx-3.5 h-2.5 w-1.5 rounded-[50%] bg-gaur" />}{f}</li>)}</ul>;
const trailOf = (x: Entry): [string, string][] => [[x.subBrand.name, `/${x.subBrand.slug}`], [x.name, pathOf(x)]];
const List = ({ title, items }: { title: string; items: string[] }) => (items.length ? <section><h2 className="t-card mb-3">{title}</h2><ul className="divide-y divide-ink/15">{items.map((x) => <li key={x} className="py-3">{x}</li>)}</ul></section> : null);
const Aside = ({ title, note, children }: { title: string; note: string; children: ReactNode }) => <aside id="ask" className="scroll-mt-24 self-start rounded-lg bg-tamal p-6 text-white sm:p-9 lg:sticky lg:top-28"><h2 className="t-sec text-[1.9rem]! text-gaur">{title}</h2><p className="mt-2 mb-6">{note}</p>{children}</aside>;

/** Three others, those of the same sub-kunj first. */
const near = <T extends Entry>(x: T, all: T[]) => { const same = (y: T) => (y.subKunj?.slug === x.subKunj?.slug ? 0 : 1); return all.filter((y) => y.slug !== x.slug).sort((a, b) => same(a) - same(b)).slice(0, 3); };
const More = ({ title, items, lang }: { title: string; items: Entry[]; lang: Lang }) => (items.length ? <section className="wrap pb-20"><h2 className="t-sec mb-7">{title}</h2><EntryRail items={items} lang={lang} /></section> : null);

export async function YatraPage({ x, lang }: { x: Yatra; lang: Lang }) {
  const d = t(lang), y = d.yatra, place = await getScene(...placesOf(x)), more = near(x, await getYatras(lang));
  return (
    <>
      <Scene lang={lang} trail={trailOf(x)} title={x.name} line={x.tagline} image={x.images[0]?.url} scene={place}>
        <Facts items={facts(x, lang)} />
      </Scene>
      <div className="sheet"><div className="wrap grid gap-14 pt-10 pb-20 md:pt-16 lg:gap-20 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-14">
          <div><p className="max-w-prose text-xl">{x.description}</p>{x.places.length > 0 && <p className="mt-5 max-w-prose t-tag text-gulal-deep">{x.places.join(", ")}</p>}</div>
          {x.itinerary.length > 0 && <section><h2 className="t-sec mb-8">{y.plan}</h2><ol className="path">{x.itinerary.map((s, i) => <li key={i}><Petal /><p className="font-semibold text-gulal">{y.day(i + 1)}</p><h3 className="t-card">{s.title}</h3><p className="mt-0.5 max-w-prose text-lg">{s.text}</p></li>)}</ol></section>}
          <div className="grid gap-10 sm:grid-cols-2"><List title={y.includes} items={x.includes} /><List title={y.excludes} items={x.excludes} /></div>
          <List title={y.know} items={x.goodToKnow} />
        </div>
        <Aside title={y.ask2} note={y.note}><RequestForm kind="yatra" slug={x.slug} lang={lang} departures={x.departures} /></Aside><AskBar label={y.ask2} />
      </div><More title={y.more} items={more} lang={lang} /></div>
      <NextKunj kunj={x.subBrand} scene={await getScene(x.subBrand.slug)} lang={lang} label={d.hero.back} />
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trailOf(x)])} /><Ld data={tripLd(lang, x, place.wide.og)} />
    </>
  );
}

export async function SevaPage({ x, lang }: { x: Seva; lang: Lang }) {
  const d = t(lang), s = d.seva, place = await getScene(...placesOf(x)), more = near(x, await getSevas(lang));
  return (
    <>
      <Scene lang={lang} trail={trailOf(x)} title={x.name} line={x.tagline} image={x.images[0]?.url} scene={place}><Facts items={[s.by[x.by], x.place, x.videoPromise ? s.video : ""].filter(Boolean)} /></Scene>
      <div className="sheet"><div className="wrap grid gap-14 pt-10 pb-20 md:pt-16 lg:gap-20 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-12">
          {x.need && <p className="rounded-lg bg-kamal/60 p-6 text-xl"><strong>{s.need}</strong> {x.need.note}</p>}
          <p className="max-w-prose text-xl">{x.description}</p>
          <section><h2 className="t-sec mb-7">{s.how}</h2><ol className="path">{(x.steps.length ? x.steps : [...s.path, ...(x.videoPromise ? [s.videoNote] : [])]).map((a) => <li key={a} className="text-lg"><Petal />{a}</li>)}</ol></section>
          {x.videoPromise && x.steps.length > 0 && <p className="max-w-prose text-lg">{s.videoNote}</p>}
        </div>
        <Aside title={s.ask[x.by]} note={s.note}><RequestForm kind="seva" slug={x.slug} lang={lang} options={x.options} customFrom={x.customAmountFrom} by={x.by} /></Aside><AskBar label={s.ask[x.by]} />
      </div><More title={s.more} items={more} lang={lang} /></div>
      <NextKunj kunj={x.subBrand} scene={await getScene(x.subBrand.slug)} lang={lang} label={d.hero.back} />
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trailOf(x)])} />
    </>
  );
}

export async function GranthPage({ x, lang }: { x: Granth; lang: Lang }) {
  const d = t(lang), g = d.granth, place = await getScene(...placesOf(x)), book = x.productSlug ? await getProduct(x.productSlug, lang) : null;
  return (
    <>
      <Scene lang={lang} trail={trailOf(x)} title={x.name} line={x.tagline} image={x.images[0]?.url} scene={place}><Facts items={[x.author, x.language].filter(Boolean)} /></Scene>
      <div className="sheet"><div className="wrap grid gap-12 pt-10 pb-20 md:pt-16 lg:gap-20 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="max-w-prose text-xl">{x.description}</p>
          <h2 className="t-sec mt-12 mb-5">{g.read}</h2>
          {x.chapters.length ? <ul>{x.chapters.map((c) => <li key={c.number} className="border-t border-ink/15"><Link className="group flex items-center gap-5 py-4 hover:text-gulal" href={href(lang, `${pathOf(x)}/${c.number}`)}><span className="grid size-12 shrink-0 place-items-center rounded-full bg-kamal/60 text-lg font-semibold text-gulal-deep tabular-nums">{c.number}</span><span className="t-card flex-1"><span className="sr-only">{g.chapter(c.number)}: </span>{c.title}</span><Arrow /></Link></li>)}</ul> : <p className="text-lg text-soft">{g.soon}</p>}
        </div>
        {book && <div className="max-w-72"><p className="t-card mb-4">{g.books}</p><Grid items={[book]} lang={lang} single /></div>}
      </div></div>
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
      <ol className="mt-12">{c.verses.map((v) => <li key={v.number} id={v.number} className="border-t border-ink/15 py-12 text-center"><p lang="sa" className="font-title text-[clamp(1.6rem,3.2vw,2.5rem)] leading-[1.6] whitespace-pre-line text-gulal-deep">{v.text}</p><p className="mt-3 text-soft tabular-nums">{v.number}</p><p className="mx-auto mt-6 max-w-prose text-xl">{v.meaning}</p></li>)}</ol>
      <nav className="flex justify-between gap-6 border-t border-ink/15 pt-8 text-lg font-semibold text-gulal">{c.previous ? <Link href={href(lang, `${pathOf(x)}/${c.previous}`)}>{g.chapter(c.previous)}</Link> : <span />}{c.next && <Link href={href(lang, `${pathOf(x)}/${c.next}`)}>{g.chapter(c.next)}</Link>}</nav>
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} />
    </article>
  );
}
