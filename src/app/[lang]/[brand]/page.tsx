import Link from "next/link";
import { notFound } from "next/navigation";
import { line } from "@/brand/brand";
import { Shelf, Crumbs, Grid, Ld, picks } from "@/components/bits";
import { NextKunj, SubKunjs } from "@/components/tiles";
import { LeadForm } from "@/components/client";
import { Grove } from "@/components/grove";
import { PickBhog } from "@/components/pick";
import { Entries, entriesOf } from "@/components/places";
import { href, LANGS, t, type Lang } from "@/i18n";
import { getProducts, getScene, getSubBrand, getSubBrands } from "@/lib/api";
import { crumbsLd, listLd, seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang; brand: string }> };
export async function generateStaticParams() { const b = await getSubBrands("en"); return LANGS.flatMap((lang) => b.map((x) => ({ lang, brand: x.slug }))); }
export async function generateMetadata({ params }: Props) { const { lang, brand } = await params, b = await getSubBrand(brand, lang); return b ? seo({ lang, path: `/${b.slug}`, title: b.seo?.title || `${b.name}: ${b.tagline}`, description: b.seo?.description || b.story, image: (await getScene(b.slug)).wide.og }) : {}; }

const STUDIO: Record<string, "mala" | "poshak" | "gift-set"> = { tulsi: "mala", shringar: "poshak", sugandh: "gift-set" };
export default async function Kunj({ params }: Props) {
  const { lang, brand } = await params, all = await getSubBrands(lang), b = all.find((x) => x.slug === brand);
  if (!b) notFound();
  const d = t(lang), items = await getProducts(lang, { subBrand: b.slug }), l = line(b.slug), trail: [string, string][] = [[b.name, `/${b.slug}`]], kind = STUDIO[b.slug];
  const entries = await entriesOf(b, lang), rows = b.subKunjs.map((s) => ({ ...s, items: items.filter((p) => p.subKunj?.slug === s.slug), entries: entries.filter((x) => x.subKunj?.slug === s.slug) }));
  const scene = await getScene(b.slug), few = items.length > 0 && items.length <= 12, next = all[(all.indexOf(b) + 1) % all.length];
  // In the bhog kunj the first pieces with a photo hang in the mango tree.
  const hanging = b.slug === "satvik-bhog" ? picks(items).filter((p) => p.images.length && p.inStock && !p.configurator).slice(0, 6).map((p) => { const v = p.variants.find((x) => x.inStock)!; return { slug: p.slug, name: p.name, price: v.price, sku: v.sku, image: p.images[0].url }; }) : [];
  return (
    <>
      <Grove scenes={[scene]} stops={[hanging.length > 0 ? { id: "pick", name: d.pick.title } : few ? { id: "now", name: d.hero.now } : { id: "inside", name: d.hero.inside }]} cue={d.cue}>
        <section data-stop className="flex min-h-svh items-end pt-28 pb-32 md:pb-26">
          <div className="wrap"><div className="max-w-xl">
            <Crumbs lang={lang} items={trail} dark />
            <h1 className="mt-4 t-scene">{b.name}</h1>
            <p className="mt-2 font-display text-2xl text-gaur md:text-3xl">{b.tagline}</p>
            <p className="mt-4 max-w-md text-lg">{b.story}</p>
            {kind && <Link href={href(lang, `/studio/${kind}`)} className="btn btn-gold mt-6">{d.studio[kind === "gift-set" ? "gift" : kind]}</Link>}
          </div></div>
        </section>
      </Grove>
      {hanging.length > 0 && <PickBhog items={hanging} scene={scene} lang={lang} />}
      {few && <section id="now" className="wrap pt-[clamp(4rem,9vw,8rem)]"><Shelf items={picks(items)} lang={lang} title={d.hero.now} line={b.tagline} /></section>}
      <section id="inside" className="wrap sec">
        <h2 className="t-sec mb-8 md:mb-10">{d.hero.inside}</h2>
        <SubKunjs kunj={b} lang={lang} />
      </section>
      <div className="wrap space-y-24 pb-24 empty:hidden">
        {rows.map((s) => (few ? 0 : s.items.length) + s.entries.length > 0 && (
          <section key={s.slug}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h2 className="t-sec">{s.name}</h2><p className="mt-1 text-lg text-soft">{s.tagline}</p></div>{!few && s.items.length > 4 && <Link href={href(lang, `/${b.slug}/${s.slug}`)} className="font-semibold text-gulal underline underline-offset-4">{d.shop.seeAll(s.items.length)}<span className="sr-only">: {s.name}</span></Link>}</div>
            {s.entries.length > 0 && <Entries items={s.entries} lang={lang} />}
            {!few && s.items.length > 0 && <div className={s.entries.length ? "pt-12" : ""}><Grid items={picks(s.items).slice(0, 4)} lang={lang} /></div>}
          </section>
        ))}
      </div>
      {!items.length && !entries.length && <section className="bg-tamal text-white"><div className="wrap grid gap-8 py-20 md:grid-cols-2"><p className="max-w-md font-display text-3xl">{d.hero.soon}</p><LeadForm lang={lang} source="newsletter" interest={b.slug} label={d.lead.notify} /></div></section>}
      <NextKunj kunj={next} scene={await getScene(next.slug)} lang={lang} />
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} />{items.length > 0 && <Ld data={listLd(lang, b.name, items)} />}
    </>
  );
}
