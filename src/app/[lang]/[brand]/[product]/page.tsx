import { notFound, permanentRedirect } from "next/navigation";
import { line } from "@/brand/brand";
import { Crumbs, Grid, Ld } from "@/components/bits";
import { Buy } from "@/components/buy";
import { LiveProduct, SaveButton } from "@/components/client";
import { sceneOf } from "@/data/scenes";
import { href, LANGS, t, type Lang } from "@/i18n";
import { SubKunjPage } from "@/components/subkunj";
import { getProduct, getProducts, getRelated, getSubBrand } from "@/lib/api";
import { imageFor, sceneFor } from "@/lib/scene";
import { crumbsLd, productLd, productPath, seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang; brand: string; product: string }> };
export async function generateStaticParams() { const ps = await getProducts("en"), inner = [...new Set(ps.flatMap((p) => (p.subKunj ? [`${p.subBrand.slug}/${p.subKunj.slug}`] : [])))].map((x) => x.split("/")); return LANGS.flatMap((lang) => [...ps.map((p) => ({ lang, brand: p.subBrand.slug, product: p.slug })), ...inner.map(([brand, product]) => ({ lang, brand, product }))]); }
/** A sub-kunj shares this address level with products, and is only open once it holds something. */
async function innerKunj(brand: string, slug: string, lang: Lang) {
  const kunj = await getSubBrand(brand, lang), inner = kunj?.subKunjs.find((s) => s.slug === slug);
  if (!kunj || !inner) return null;
  const items = await getProducts(lang, { subBrand: brand, subKunj: slug });
  return items.length ? { kunj, inner, items } : null;
}
export async function generateMetadata({ params }: Props) {
  const { lang, brand, product } = await params, k = await innerKunj(brand, product, lang);
  if (k) return seo({ lang, path: `/${brand}/${product}`, title: `${k.inner.name}: ${k.inner.tagline}`, description: `${k.inner.tagline}. ${k.kunj.story}`, image: `${sceneOf(product, brand).dir}/og.jpg` });
  const p = await getProduct(decodeURIComponent(product), lang); return p ? seo({ lang, path: productPath(p), title: p.seo?.title || `${p.name}: ${p.tagline}`, description: p.seo?.description || p.description, image: p.images[0]?.url ?? `${sceneOf(p.subBrand.slug).dir}/og.jpg` }) : {}; }

export default async function ProductPage({ params }: Props) {
  const { lang, brand, product } = await params, k = await innerKunj(brand, product, lang);
  if (k) return <SubKunjPage lang={lang} {...k} />;
  const p = await getProduct(decodeURIComponent(product), lang);
  if (!p) notFound();
  if (p.subBrand.slug !== brand) permanentRedirect(href(lang, productPath(p)));
  const d = t(lang), related = await getRelated(p, lang), l = line(p.subBrand.slug), trail: [string, string][] = [[p.subBrand.name, `/${p.subBrand.slug}`], [p.name, productPath(p)]];
  return (
    <>
      <div className="grid pt-[4.5rem] lg:min-h-svh lg:grid-cols-[1.25fr_1fr]">
        <div className="relative h-[60svh] lg:sticky lg:top-[4.5rem] lg:h-[calc(100svh-4.5rem)]" style={{ background: `radial-gradient(70% 58% at 50% 56%, color-mix(in srgb, ${l.main} 60%, ${l.deep}), ${l.deep})` }}><LiveProduct spec={sceneFor(p)} image={imageFor(p)} alt={p.images[0]?.alt || p.name} hint={d.product.drag} /></div>
        <div className="px-5 py-10 sm:px-10 lg:px-14 lg:py-14">
          <Crumbs lang={lang} items={trail} />
          <div className="mt-5 flex items-start justify-between gap-3"><h1 className="text-[clamp(2.3rem,4.2vw,3.7rem)]">{p.name}</h1><SaveButton slug={p.slug} lang={lang} /></div>
          <p className="mt-2 mb-7 text-xl text-soft">{p.tagline}</p>
          <Buy p={p} lang={lang} />
          <h2 className="mt-8 mb-2 text-2xl">{d.product.about}</h2><p className="max-w-prose text-lg">{p.description}</p>
          {p.highlights.length > 0 && <><h2 className="mt-8 mb-2 text-2xl">{d.product.good}</h2><ul className="max-w-prose divide-y divide-ink/15">{p.highlights.map((h) => <li key={h} className="py-3">{h}</li>)}</ul></>}
        </div>
      </div>
      {related.length > 0 && <section className="wrap py-24"><h2 className="mb-10 text-[clamp(2rem,3.6vw,3rem)]">{d.product.related}</h2><Grid items={related} lang={lang} /></section>}
      <Ld data={productLd(lang, p)} /><Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} />
    </>
  );
}
