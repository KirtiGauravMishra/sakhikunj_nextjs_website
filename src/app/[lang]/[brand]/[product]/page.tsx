import { notFound, permanentRedirect } from "next/navigation";
import { Crumbs, Shelf, Ld, Photo } from "@/components/bits";
import { Buy } from "@/components/buy";
import { Gallery } from "@/components/zoom";
import { NextKunj } from "@/components/tiles";
import { SaveButton } from "@/components/client";
import { GranthPage, SevaPage, SubKunjPage, YatraPage, entriesOf, pathOf } from "@/components/places";
import { href, LANGS, t, type Lang } from "@/i18n";
import { getGranth, getProduct, getProducts, getRelated, getScene, getSeva, getSubBrand, getSubBrands, getYatra, placesOf } from "@/lib/api";
import { productPath } from "@/lib/paths";
import { crumbsLd, productLd, seo } from "@/lib/seo";
import type { Product } from "@/lib/types";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang; brand: string; product: string }> };

/** Everything inside a kunj shares one address level: its sub-kunjs, its yatras, sevas or granths, and its products. */
async function find(brand: string, slug: string, lang: Lang) {
  const kunj = await getSubBrand(brand, lang);
  if (!kunj) return null;
  const inner = kunj.subKunjs.find((s) => s.slug === slug);
  if (inner) {
    const [items, entries] = await Promise.all([getProducts(lang, { subBrand: brand, subKunj: slug, limit: 1 }), entriesOf(kunj, lang)]);
    return { is: "sub" as const, kunj, inner, empty: !items.length && !entries.some((x) => x.subKunj?.slug === slug) };
  }
  if (kunj.kind === "yatra") { const x = await getYatra(slug, lang); if (x) return { is: "yatra" as const, x }; }
  if (kunj.kind === "seva") { const x = await getSeva(slug, lang); if (x) return { is: "seva" as const, x }; }
  if (kunj.kind === "granth") { const x = await getGranth(slug, lang); if (x) return { is: "granth" as const, x }; }
  const x = await getProduct(slug, lang);
  return x && { is: "product" as const, x };
}

export async function generateStaticParams() {
  const [brands, products] = await Promise.all([getSubBrands("en"), getProducts("en")]), entries = (await Promise.all(brands.map((b) => entriesOf(b, "en")))).flat();
  const all = [...entries, ...products], subs = [...new Set(all.flatMap((x) => (x.subKunj ? [`${x.subBrand.slug}/${x.subKunj.slug}`] : [])))].map((s) => s.split("/"));
  // Pages nobody has asked for yet are built on their first visit.
  return LANGS.flatMap((lang) => [...subs, ...[...entries, ...products.filter((p) => p.featured)].map((x) => [x.subBrand.slug, x.slug])].map(([brand, product]) => ({ lang, brand, product })));
}

export async function generateMetadata({ params }: Props) {
  const { lang, brand, product } = await params, f = await find(brand, decodeURIComponent(product), lang);
  if (!f) return {};
  if (f.is === "sub") return seo({ lang, path: `/${brand}/${product}`, title: `${f.inner.name}: ${f.inner.tagline}`, description: `${f.inner.tagline}. ${f.kunj.story}`, noindex: f.empty, image: (await getScene(`${brand}--${product}`, brand)).wide.og });
  const x = f.x;
  return seo({ lang, path: pathOf(x), title: x.seo?.title || `${x.name}: ${x.tagline.replace(/[.।]$/, "")}`, description: x.seo?.description || x.description, image: x.images[0]?.url ?? (await getScene(...placesOf(x))).wide.og });
}

export default async function Inside({ params }: Props) {
  const { lang, brand, product } = await params, f = await find(brand, decodeURIComponent(product), lang);
  if (!f) notFound();
  if (f.is === "sub") return <SubKunjPage lang={lang} kunj={f.kunj} inner={f.inner} />;
  if (f.x.subBrand.slug !== brand) permanentRedirect(href(lang, pathOf(f.x)));
  if (f.is === "yatra") return <YatraPage x={f.x} lang={lang} />;
  if (f.is === "seva") return <SevaPage x={f.x} lang={lang} />;
  if (f.is === "granth") return <GranthPage x={f.x} lang={lang} />;
  return <ProductPage p={f.x} lang={lang} />;
}

async function ProductPage({ p, lang }: { p: Product; lang: Lang }) {
  const d = t(lang), related = await getRelated(p, lang), place = await getScene(p.subBrand.slug), sub = p.subKunj, trail: [string, string][] = [[p.subBrand.name, `/${p.subBrand.slug}`], ...(sub ? [[sub.name, `/${p.subBrand.slug}/${sub.slug}`] as [string, string]] : []), [p.name, productPath(p)]];
  return (
    <>
      <div className="grid lg:grid-cols-[1.12fr_1fr]">
        <div className="relative h-[min(112vw,68svh)] overflow-hidden bg-[#efe9dc] lg:sticky lg:top-0 lg:h-svh">
          {p.images.length ? <Gallery images={p.images} name={p.name} lang={lang} /> : <Photo url={null} alt="" sizes="100vw" />}
          <SaveButton slug={p.slug} lang={lang} className="disc absolute! right-4 bottom-11 lg:hidden!" />
        </div>
        <div className="sheet px-5 pt-7 pb-6 sm:px-10 lg:mt-0! lg:rounded-none! lg:px-16 lg:pt-30 lg:pb-20">
          <Crumbs lang={lang} items={trail.slice(0, -1)} />
          <div className="mt-3 flex items-start justify-between gap-3"><h1 className="text-[clamp(2.125rem,4vw,3.5rem)]">{p.name}</h1><SaveButton slug={p.slug} lang={lang} className="mt-1 shrink-0 border-[1.5px] border-ink/20 max-lg:hidden!" /></div>
          <p className="mt-1.5 mb-5 text-xl text-soft">{p.tagline}</p>
          <Buy p={p} lang={lang} />
          <h2 className="t-card mt-8 mb-1.5">{d.product.about}</h2><p className="max-w-prose text-lg">{p.description}</p>
          {p.highlights.length > 0 && <ul className="mt-5 max-w-prose space-y-2.5">{p.highlights.map((h) => <li key={h} className="flex gap-3 text-lg"><span aria-hidden className="mt-[.7em] h-2.5 w-1.5 shrink-0 rounded-[50%] bg-gulal" />{h}</li>)}</ul>}
        </div>
      </div>
      {related.length > 0 && <section className="wrap sec"><Shelf items={related} lang={lang} title={d.product.related} /></section>}
      <NextKunj kunj={p.subBrand} scene={place} lang={lang} label={d.product.home} />
      <Ld data={productLd(lang, p)} /><Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} />
    </>
  );
}
