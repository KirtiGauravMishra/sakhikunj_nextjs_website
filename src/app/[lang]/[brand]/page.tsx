import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { line } from "@/brand/brand";
import { Crumbs, Grid, Ld, picks } from "@/components/bits";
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
  const scene = await getScene(b.slug), few = items.length > 0 && items.length <= 12;
  // In the bhog kunj the first pieces with a photo hang in the mango tree.
  const hanging = b.slug === "satvik-bhog" ? picks(items).filter((p) => p.images.length && p.inStock && !p.configurator).slice(0, 6).map((p) => { const v = p.variants.find((x) => x.inStock)!; return { slug: p.slug, name: p.name, price: v.price, sku: v.sku, image: p.images[0].url }; }) : [];
  return (
    <>
      <Grove scenes={[scene]} stops={[hanging.length > 0 ? { id: "pick", name: d.pick.title } : { id: "inside", name: d.hero.inside }]} cue={d.cue}>
        <section data-stop className="flex min-h-svh items-end pt-28 pb-32 md:items-center md:pb-0">
          <div className="wrap"><div className="max-w-xl">
            <Crumbs lang={lang} items={trail} dark />
            <h1 className="mt-4 text-[clamp(3.2rem,7.5vw,6.4rem)]">{b.name}</h1>
            <p className="mt-2 font-display text-2xl text-gaur md:text-3xl">{b.tagline}</p>
            <p className="mt-4 max-w-md text-lg">{b.story}</p>
            {kind && <Link href={href(lang, `/studio/${kind}`)} className="btn btn-gold mt-6">{d.studio[kind === "gift-set" ? "gift" : kind]}</Link>}
          </div></div>
        </section>
      </Grove>
      {hanging.length > 0 && <PickBhog items={hanging} scene={scene} lang={lang} />}
      <section id="inside" className="wrap py-20 md:py-28">
        <h2 className="text-[clamp(2.2rem,4.6vw,3.8rem)]">{d.hero.inside}</h2>
        <ul className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-7">
          {b.subKunjs.map((s) => (
            <li key={s.slug} className="rise">
              <Link href={href(lang, `/${b.slug}/${s.slug}`)} className="group block">
                <div className="relative aspect-[16/9] overflow-hidden rounded-md" style={{ background: l.deep }}>{s.imageUrl && <Image src={s.imageUrl} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" className="object-cover transition-transform duration-700 group-hover:scale-105" />}</div>
                <h3 className="mt-3 text-2xl group-hover:text-gulal">{s.name}</h3><p className="text-soft">{s.tagline}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <div className="wrap space-y-24 pb-24">
        {few && <section><h2 className="mb-8 text-[clamp(2.2rem,4.6vw,3.8rem)]">{d.hero.now}</h2><Grid items={picks(items)} lang={lang} /></section>}
        {rows.map((s) => (few ? 0 : s.items.length) + s.entries.length > 0 && (
          <section key={s.slug}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-[clamp(2rem,3.6vw,3rem)]">{s.name}</h2><p className="mt-1 text-lg text-soft">{s.tagline}</p></div>{!few && s.items.length > 4 && <Link href={href(lang, `/${b.slug}/${s.slug}`)} className="font-semibold text-gulal underline underline-offset-4">{d.shop.seeAll(s.items.length)}<span className="sr-only">: {s.name}</span></Link>}</div>
            {s.entries.length > 0 && <Entries items={s.entries} lang={lang} />}
            {!few && s.items.length > 0 && <div className={s.entries.length ? "pt-12" : ""}><Grid items={picks(s.items).slice(0, 4)} lang={lang} /></div>}
          </section>
        ))}
      </div>
      {!items.length && !entries.length && <section className="bg-tamal text-white"><div className="wrap grid gap-8 py-20 md:grid-cols-2"><p className="max-w-md font-display text-3xl">{d.hero.soon}</p><LeadForm lang={lang} source="newsletter" interest={b.slug} label={d.lead.notify} /></div></section>}
      <nav className="wrap py-20" aria-label={d.hero.more}>
        <h2 className="mb-6 text-3xl">{d.hero.more}</h2>
        <ul className="flex flex-wrap gap-x-8 gap-y-3 text-xl">{all.filter((x) => x.slug !== b.slug).map((x) => <li key={x.slug}><Link href={href(lang, `/${x.slug}`)} className="inline-block py-1.5 underline decoration-ink/30 underline-offset-8 hover:text-gulal">{x.name}</Link></li>)}</ul>
      </nav>
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} />{items.length > 0 && <Ld data={listLd(lang, b.name, items)} />}
    </>
  );
}
