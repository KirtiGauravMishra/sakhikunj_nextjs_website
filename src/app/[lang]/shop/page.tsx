import Link from "next/link";
import { Crumbs, FEW, Grid, Ld, picks } from "@/components/bits";
import { href, t, type Lang } from "@/i18n";
import { getProducts, getSubBrands } from "@/lib/api";
import { crumbsLd, listLd, seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, m = t(lang).meta; return seo({ lang, path: "/shop", title: m.shop, description: m.shopDesc }); }
export default async function Shop({ params }: Props) {
  const { lang } = await params, d = t(lang), [items, brands] = await Promise.all([getProducts(lang), getSubBrands(lang)]);
  const trail: [string, string][] = [[d.nav.shop, "/shop"]];
  return (
    <div className="wrap pt-28 pb-24">
      <Crumbs lang={lang} items={trail} />
      <h1 className="mt-5 text-[clamp(2.6rem,6vw,4.8rem)]">{d.shop.title}</h1>
      <nav aria-label={d.foot.shop} className="my-8 flex flex-wrap gap-2">{brands.map((b) => <Link key={b.slug} href={href(lang, `/${b.slug}`)} className="btn btn-line min-h-11! px-5! py-1! hover:bg-tamal hover:text-white">{b.name}</Link>)}</nav>
      {items.length <= FEW ? <Grid items={brands.flatMap((b) => picks(items.filter((p) => p.subBrand.slug === b.slug)))} lang={lang} eager={4} /> : brands.map((b, n) => { const own = items.filter((p) => p.subBrand.slug === b.slug), top = picks(own).slice(0, 8); return top.length > 0 && <section key={b.slug} className="py-10"><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 className="text-[clamp(2rem,3.6vw,3rem)]">{b.name}</h2>{own.length > top.length && <Link className="font-semibold text-gulal underline underline-offset-4" href={href(lang, `/${b.slug}`)}>{d.shop.seeAll(own.length)}<span className="sr-only">: {b.name}</span></Link>}</div><Grid items={top} lang={lang} eager={n ? 0 : 4} /></section>; })}{!items.length && <p>{d.shop.empty}</p>}
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} /><Ld data={listLd(lang, d.shop.title, items)} />
    </div>
  );
}
