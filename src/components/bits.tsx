import Link from "next/link";
import Image from "next/image";
import { line } from "@/brand/brand";
import { BUILT_IN } from "@/data/scenes";
import { href, inr, t, type Lang } from "@/i18n";
import { productPath } from "@/lib/paths";
import type { PostCard, Product } from "@/lib/types";
import { SaveButton, Tilt } from "./client";

export function Ld({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Crumbs({ lang, items, dark }: { lang: Lang; items: [string, string][]; dark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-[.95rem] ${dark ? "text-white/80" : "text-soft"}`}>
      <ol className="flex flex-wrap gap-x-2">
        <li><Link className="hover:underline" href={href(lang)}>{t(lang).crumbs}</Link></li>
        {items.map(([name, path], i) => <li key={path} className="flex gap-2"><span aria-hidden>/</span>{i === items.length - 1 ? <span aria-current="page">{name}</span> : <Link className="hover:underline" href={href(lang, path)}>{name}</Link>}</li>)}
      </ol>
    </nav>
  );
}

/** The photo of a piece, or the brand's flower where no photo exists yet. */
export function Photo({ url, alt, sizes, priority }: { url?: string | null; alt: string; sizes: string; priority?: boolean }) {
  // The symbol stays behind the photo, so a slow connection never shows an empty card.
  return <><span className="absolute inset-0 grid place-items-center"><Image src="/brand/symbol-gold.svg" alt="" width={120} height={120} unoptimized className="w-2/5 opacity-75" /></span>{url && <Image src={url} alt={alt} fill sizes={sizes} priority={priority} className="lift object-cover" />}</>;
}

export function Price({ p, lang, big }: { p: Pick<Product, "price" | "mrp">; lang: Lang; big?: boolean }) {
  void lang;
  return <span className={`flex items-baseline gap-2 tabular-nums ${big ? "text-3xl" : "text-lg"}`}><span className="font-semibold">{inr(p.price)}</span>{p.mrp > p.price && <s className="text-[.72em] opacity-65">{inr(p.mrp)}</s>}</span>;
}

/** One from each list in turn, so that no single kunj fills the first row. */
export const inTurn = <T,>(lists: T[][]) => Array.from({ length: Math.max(0, ...lists.map((l) => l.length)) }, (_, i) => lists.flatMap((l) => (i < l.length ? [l[i]] : []))).flat();
/** What to show first on a short shelf: chosen pieces, then those with a photo. */
export const picks = (items: Product[]) => { const rank = (p: Product) => (p.featured ? 0 : 1) + (p.images.length ? 0 : 2); return [...items].sort((a, b) => rank(a) - rank(b)); };

export function ProductCard({ p, lang, priority, sizes = "(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 300px", big }: { p: Product; lang: Lang; priority?: boolean; sizes?: string; /** Fills the height it is given on wide screens. */ big?: boolean }) {
  const l = line(p.subBrand.slug);
  return (
    <article className="relative h-full">
      <Tilt className="h-full">
        <Link href={href(lang, productPath(p))} className="group flex h-full flex-col">
          <div className={`relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-md ${big ? "md:aspect-auto md:flex-1" : ""}`} style={{ background: `radial-gradient(90% 62% at 50% 56%, color-mix(in srgb, ${l.main} 14%, white), color-mix(in srgb, ${l.main} 34%, white))` }}>
            <Photo url={p.images[0]?.url} alt={p.images[0]?.alt || p.name} sizes={sizes} priority={priority} />
          </div>
          <div className={`flex flex-col gap-0.5 pt-4 ${big ? "" : "flex-1"}`}>
            <h3 className={big ? "t-card" : "t-name"}>{p.name}</h3>
            <p className="mb-1 text-[.98rem] leading-snug text-soft">{p.tagline}</p>
            <div className="mt-auto">{p.inStock ? <Price p={p} lang={lang} /> : <span className="text-soft">{t(lang).product.out}</span>}</div>
          </div>
        </Link>
      </Tilt>
      <SaveButton slug={p.slug} lang={lang} className="absolute -top-1 -right-1.5 sm:top-0 sm:right-0" />
    </article>
  );
}
/** The head of a section: its name, one line, and the way to see all of it. */
export const Head = ({ title, sub, link }: { title: string; sub?: string; link?: [string, string] }) => <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-10"><div><h2 className="t-sec">{title}</h2>{sub && <p className="mt-1.5 max-w-xl text-lg text-soft">{sub}</p>}</div>{link && <Link href={link[0]} className="link inline-flex min-h-11 items-center">{link[1]}</Link>}</div>;
/** A short shelf never leaves empty places: one or two pieces stand large, and an odd number gives the first piece a double place. */
export function Shelf({ items, lang, eager, title, line: note }: { items: Product[]; lang: Lang; eager?: boolean; title?: string; line?: string }) {
  const n = items.length, head = title && <div className="mb-8 md:mb-10"><h2 className="t-sec">{title}</h2>{note && <p className="mt-1.5 max-w-sm text-lg text-soft">{note}</p>}</div>;
  if (n <= 2) return (
    <div className="lg:grid lg:grid-cols-[1fr_2.1fr] lg:gap-14"><div className="lg:sticky lg:top-32 lg:self-start">{head}</div>
      <ul className={`grid gap-x-4 gap-y-10 md:gap-x-8 ${n === 2 ? "grid-cols-2" : "max-w-xl"}`}>{items.map((p) => <li key={p.slug} className="rise"><ProductCard p={p} lang={lang} priority={eager} sizes="(max-width: 768px) 50vw, 460px" /></li>)}</ul>
    </div>);
  const lead = n === 3 || n === 7 || n % 4 === 1, cols = n === 7 ? "lg:grid-cols-5" : n === 3 || n === 6 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  return <>{head}<ul className={`grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-7 ${cols}`}>{items.map((p, i) => <li key={p.slug} className={`rise ${lead && !i ? "col-span-2 md:row-span-2" : ""}`}><ProductCard p={p} lang={lang} priority={eager && i < 4} big={lead && !i} sizes={lead && !i ? "(max-width: 1024px) 100vw, 620px" : undefined} /></li>)}</ul></>;
}

export function Grid({ items, lang, eager = 0, single }: { items: Product[]; lang: Lang; eager?: number; single?: boolean }) {
  return <ul className={single ? "" : "grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7"}>{items.map((p, i) => <li key={p.slug} className="rise"><ProductCard p={p} lang={lang} priority={i < eager} /></li>)}</ul>;
}

const SCENES = Object.keys(BUILT_IN).filter((k) => k !== "hero");
/** A story without its own cover borrows a kunj, always the same one. */
export const storyScene = (slug: string) => `/kunj/${SCENES[[...slug].reduce((a, c) => (a * 31 + c.codePointAt(0)!) % 9973, 7) % SCENES.length]}/photo.webp`;

export function StoryCard({ p, lang, wide }: { p: PostCard; lang: Lang; wide?: boolean }) {
  return (
    <article className={wide ? "md:col-span-2 md:row-span-2" : ""}>
      <Link href={href(lang, `/blog/${p.slug}`)} className="group block">
        <div className={`relative overflow-hidden rounded-lg bg-tamal ${wide ? "aspect-[4/3] md:aspect-[16/9]" : "aspect-[4/3]"}`}>
          {!p.cover && <Image src={storyScene(p.slug)} alt="" fill sizes={wide ? "(max-width:768px) 100vw, 860px" : "(max-width:768px) 100vw, 420px"} className="framed object-cover transition-transform duration-700 group-hover:scale-105" />}{p.cover && <Image src={p.cover.url} alt={p.cover.alt} fill sizes={wide ? "(max-width:768px) 100vw, 800px" : "(max-width:768px) 100vw, 400px"} className={`transition-transform duration-700 group-hover:scale-105 ${p.cover.url.includes("home") || !p.cover.url.startsWith("/renders") ? "object-cover" : "object-contain p-6"}`} />}
        </div>
        <h3 className={`mt-4 group-hover:text-gulal ${wide ? "t-sec" : "t-card"}`}>{p.title}</h3>
        <p className="mt-2 text-soft">{p.excerpt}</p>
        <p className="mt-2 text-[.95rem] text-soft">{p.category.name}, {t(lang).blog.read(p.readingMinutes)}</p>
      </Link>
    </article>
  );
}
