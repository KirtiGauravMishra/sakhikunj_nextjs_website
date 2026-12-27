import Link from "next/link";
import Image from "next/image";
import { line } from "@/brand/brand";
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

/** What to show first on a short shelf: chosen pieces, then those with a photo. */
export const FEW = 24;
export const picks = (items: Product[]) => { const rank = (p: Product) => (p.featured ? 0 : 1) + (p.images.length ? 0 : 2); return [...items].sort((a, b) => rank(a) - rank(b)); };

export function ProductCard({ p, lang, priority }: { p: Product; lang: Lang; priority?: boolean }) {
  const l = line(p.subBrand.slug);
  return (
    <article className="relative h-full">
      <Tilt className="h-full">
        <Link href={href(lang, productPath(p))} className="group flex h-full flex-col">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-md" style={{ background: `radial-gradient(90% 62% at 50% 56%, color-mix(in srgb, ${l.main} 14%, white), color-mix(in srgb, ${l.main} 34%, white))` }}>
            <Photo url={p.images[0]?.url} alt={p.images[0]?.alt || p.name} sizes="(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 300px" priority={priority} />
          </div>
          <div className="flex flex-1 flex-col gap-0.5 pt-4">
            <h3 className="font-body! text-[1.12rem] leading-snug! font-semibold">{p.name}</h3>
            <p className="mb-1 text-[.98rem] leading-snug text-soft">{p.tagline}</p>
            <div className="mt-auto">{p.inStock ? <Price p={p} lang={lang} /> : <span className="text-soft">{t(lang).product.out}</span>}</div>
          </div>
        </Link>
      </Tilt>
      <SaveButton slug={p.slug} lang={lang} className="absolute top-0 right-0" />
    </article>
  );
}
export function Grid({ items, lang, eager = 0, single }: { items: Product[]; lang: Lang; eager?: number; single?: boolean }) {
  return <ul className={single ? "" : "grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7"}>{items.map((p, i) => <li key={p.slug} className="rise"><ProductCard p={p} lang={lang} priority={i < eager} /></li>)}</ul>;
}

export function StoryCard({ p, lang, wide }: { p: PostCard; lang: Lang; wide?: boolean }) {
  return (
    <article className={wide ? "md:col-span-2" : ""}>
      <Link href={href(lang, `/blog/${p.slug}`)} className="group block">
        <div className={`relative overflow-hidden rounded-md bg-tamal ${wide ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
          {p.cover && <Image src={p.cover.url} alt={p.cover.alt} fill sizes={wide ? "(max-width:768px) 100vw, 800px" : "(max-width:768px) 100vw, 400px"} className={`transition-transform duration-700 group-hover:scale-105 ${p.cover.url.includes("home") || !p.cover.url.startsWith("/renders") ? "object-cover" : "object-contain p-6"}`} />}
        </div>
        <h3 className={`mt-4 group-hover:text-gulal ${wide ? "text-3xl" : "text-2xl"}`}>{p.title}</h3>
        <p className="mt-2 text-soft">{p.excerpt}</p>
        <p className="mt-2 text-[.95rem] text-soft">{p.category.name}, {t(lang).blog.read(p.readingMinutes)}</p>
      </Link>
    </article>
  );
}
