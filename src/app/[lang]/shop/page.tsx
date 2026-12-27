import Link from "next/link";
import { FEW, Grid, Shelf, Ld, picks } from "@/components/bits";
import { Scene } from "@/components/places";
import { href, t, type Lang } from "@/i18n";
import { getProducts, getScene, getSubBrands } from "@/lib/api";
import { crumbsLd, listLd, seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, m = t(lang).meta; return seo({ lang, path: "/shop", title: m.shop, description: m.shopDesc }); }
export default async function Shop({ params }: Props) {
  const { lang } = await params, d = t(lang), [items, brands] = await Promise.all([getProducts(lang), getSubBrands(lang)]);
  const trail: [string, string][] = [[d.nav.shop, "/shop"]];
  return (
    <>
      <Scene low lang={lang} trail={trail} title={d.shop.title} line={d.hero.line} scene={await getScene("pravesh")} />
      <div className="wrap pt-10 pb-28">
      <nav aria-label={d.foot.shop} className="rail mb-12 gap-2.5! md:flex-wrap">{brands.map((b) => <Link key={b.slug} href={href(lang, `/${b.slug}`)} className="btn btn-line min-h-12! px-5! py-1! whitespace-nowrap hover:bg-tamal hover:text-white">{b.name}</Link>)}</nav>
      {items.length <= FEW ? <Shelf items={brands.flatMap((b) => picks(items.filter((p) => p.subBrand.slug === b.slug)))} lang={lang} eager /> : brands.map((b, n) => { const own = items.filter((p) => p.subBrand.slug === b.slug), top = picks(own).slice(0, 8); return top.length > 0 && <section key={b.slug} className="py-10"><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 className="t-sec">{b.name}</h2>{own.length > top.length && <Link className="font-semibold text-gulal underline underline-offset-4" href={href(lang, `/${b.slug}`)}>{d.shop.seeAll(own.length)}<span className="sr-only">: {b.name}</span></Link>}</div><Grid items={top} lang={lang} eager={n ? 0 : 4} /></section>; })}{!items.length && <p>{d.shop.empty}</p>}
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} /><Ld data={listLd(lang, d.shop.title, items)} />
      </div>
    </>
  );
}
