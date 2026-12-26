import Link from "next/link";
import { Crumbs, Grid, Ld } from "@/components/bits";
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
      {items.length ? <Grid items={items} lang={lang} eager={4} /> : <p>{d.shop.empty}</p>}
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} /><Ld data={listLd(lang, d.shop.title, items)} />
    </div>
  );
}
