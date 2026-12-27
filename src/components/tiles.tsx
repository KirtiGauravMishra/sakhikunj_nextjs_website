import Image from "next/image";
import Link from "next/link";
import { BUILT_IN, type Scene } from "@/data/scenes";
import { href, inr, t, type Lang } from "@/i18n";
import type { Granth, Seva, SubBrand, Yatra } from "@/lib/types";
import { Poster } from "./poster";

export type Entry = Yatra | Seva | Granth;
export const pathOf = (x: { slug: string; subBrand: { slug: string } }) => `/${x.subBrand.slug}/${x.slug}`;
export function facts(x: Entry, lang: Lang) {
  const d = t(lang);
  if ("days" in x) return [d.yatra.days(x.days, x.nights), x.onFoot ? d.yatra.foot : "", x.season, x.priceFrom ? d.yatra.from(inr(x.priceFrom)) : ""].filter(Boolean);
  if ("by" in x) return [d.seva.by[x.by], x.options.length ? d.seva.start(inr(Math.min(...x.options.map((o) => o.amount), x.customAmountFrom ?? Infinity))) : "", x.videoPromise ? d.seva.video : ""].filter(Boolean);
  return [x.author, x.language, x.chapters.length ? d.granth.open : ""].filter(Boolean);
}

/** A yatra or a seva: its photograph with the name on it, and the facts underneath. */
export function EntryCard({ x, lang, sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 430px", short }: { x: Entry; lang: Lang; sizes?: string; /** Fewer facts, for a rail. */ short?: boolean }) {
  const f = facts(x, lang), im = x.images[0];
  return (
    <article>
      <Link href={href(lang, pathOf(x))} className="group block">
        <span className="scene-tile aspect-[4/3]">{im ? <Image src={im.url} alt={im.alt} fill sizes={sizes} className="object-cover" /> : <Image src={BUILT_IN[x.subBrand.slug]?.wide.photo ?? BUILT_IN.hero.wide.photo} alt="" fill sizes={sizes} className="framed object-cover" />}
          <h3 className="t-sec absolute inset-x-0 bottom-0 z-1 p-5 text-[clamp(1.6rem,2.2vw,2.1rem)]!">{x.name}</h3></span>
        <span className="mt-3 block px-1 text-lg leading-snug">{x.tagline}</span>
        <span className="mt-1.5 flex flex-wrap gap-x-5 px-1 font-semibold">{(short ? f.slice(0, 2) : f).map((y, i) => <span key={y} className={i ? "text-soft" : "text-gulal-deep"}>{y}</span>)}</span>
      </Link>
    </article>
  );
}
/** A swiped row on phones, a grid on wide screens. */
export const EntryRail = ({ items, lang }: { items: Entry[]; lang: Lang }) => <ul className="rail lg:mx-0! lg:grid lg:grid-cols-3 lg:gap-7! lg:overflow-visible! lg:px-0!">{items.map((x) => <li key={x.slug} className="w-[80vw] max-w-96 lg:w-auto lg:max-w-none"><EntryCard x={x} lang={lang} short sizes="(max-width: 1024px) 80vw, 430px" /></li>)}</ul>;

/** The smaller kunjs, each shown as its own scene with its name on it. Swiped on phones, laid out on wide screens. */
export function SubKunjs({ kunj, lang, skip }: { kunj: SubBrand; lang: Lang; skip?: string }) {
  const list = kunj.subKunjs.filter((s) => s.slug !== skip), n = list.length;
  // The first tile takes two places when that fills the last row.
  const cols = n % 4 === 0 ? "lg:grid-cols-4" : n % 4 === 3 ? "lg:grid-cols-4 lg:[&>:first-child]:col-span-2" : n % 3 === 2 ? "lg:grid-cols-3 lg:[&>:first-child]:col-span-2" : "lg:grid-cols-3";
  return (
    <ul className={`rail lg:mx-0! lg:grid lg:overflow-visible! lg:px-0! ${cols}`}>
      {list.map((s) => (
        <li key={s.slug} className="w-[62vw] max-w-72 sm:w-72 lg:w-auto lg:max-w-none">
          <Link href={href(lang, `/${kunj.slug}/${s.slug}`)} className="scene-tile h-[21rem] lg:h-88">
            {(s.imageUrl || BUILT_IN[kunj.slug]) && <Image src={s.imageUrl || BUILT_IN[kunj.slug].wide.photo} alt="" fill sizes="(max-width: 1024px) 130vw, 640px" className="framed object-cover" />}
            <span className="absolute inset-x-0 bottom-0 z-1 p-5"><span className="block font-title text-[1.75rem] leading-snug">{s.name}</span><span className="mt-1 block text-white/90">{s.tagline}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export const Arrow = () => <svg aria-hidden width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:translate-x-1"><path d="M1 7h17M12.5 1.5 18 7l-5.5 5.5" /></svg>;
/** The way out of a kunj is the way into the next one. */
export function NextKunj({ kunj, scene, lang, label }: { kunj: { slug: string; name: string; tagline?: string }; scene: Scene; lang: Lang; label?: string }) {
  const d = t(lang);
  return (
    <section data-dark>
      <Link href={href(lang, `/${kunj.slug}`)} className="scene-tile group rounded-none! h-[62svh] min-h-[27rem] lg:h-[74svh]">
        <Poster scene={scene} lazy />
        <span className="wrap absolute inset-x-0 bottom-0 z-1 flex flex-wrap items-end justify-between gap-x-6 gap-y-5 pb-10 md:pb-16">
          <span><span className="block text-lg">{label ?? d.hero.more}</span><span className="t-kunj mt-0.5 block">{kunj.name}</span>{kunj.tagline && <span className="t-tag mt-1 block text-gaur">{kunj.tagline}</span>}</span>
          <span className="btn btn-gold">{d.hero.enter}<Arrow /></span>
        </span>
      </Link>
    </section>
  );
}
