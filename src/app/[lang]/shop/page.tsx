import { Crumbs, inTurn, Ld, picks, ProductCard } from "@/components/bits";
import { ShopShelf } from "@/components/shop";
import { t, type Lang } from "@/i18n";
import { getProducts, getScene, getSubBrands } from "@/lib/api";
import { crumbsLd, listLd, seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, m = t(lang).meta; return seo({ lang, path: "/shop", title: m.shop, description: m.shopDesc }); }
export default async function Shop({ params }: Props) {
  const { lang } = await params, d = t(lang), [items, brands] = await Promise.all([getProducts(lang), getSubBrands(lang)]);
  const trail: [string, string][] = [[d.nav.shop, "/shop"]];
  const shown = brands.filter((b) => items.some((p) => p.subBrand.slug === b.slug)), photos = await Promise.all(shown.map((b) => getScene(b.slug)));
  return (
    <div className="wrap pt-26 pb-24 md:pt-32">
      <Crumbs lang={lang} items={trail} />
      <h1 className="t-page mt-3">{d.shop.title}</h1><p className="mt-1.5 mb-7 text-lg text-soft">{d.shop.line}</p>
      <ShopShelf lang={lang} tabs={shown.map((b, i) => ({ slug: b.slug, name: b.name, photo: photos[i].wide.photo }))} items={inTurn(shown.map((b) => picks(items.filter((p) => p.subBrand.slug === b.slug)))).map((p, i) => ({ slug: p.slug, kunj: p.subBrand.slug, price: p.price, card: <ProductCard p={p} lang={lang} priority={i < 4} /> }))} />
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} /><Ld data={listLd(lang, d.shop.title, items)} />
    </div>
  );
}
