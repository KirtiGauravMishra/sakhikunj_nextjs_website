import Link from "next/link";
import { notFound } from "next/navigation";
import { line } from "@/brand/brand";
import { Crumbs, Grid, Ld } from "@/components/bits";
import { LiveProduct } from "@/components/client";
import { href, LANGS, t, type Lang } from "@/i18n";
import { getProducts, getSubBrand, getSubBrands } from "@/lib/api";
import { crumbsLd, listLd, seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang; brand: string }> };
export async function generateStaticParams() { const b = await getSubBrands("en"); return LANGS.flatMap((lang) => b.map((x) => ({ lang, brand: x.slug }))); }
export async function generateMetadata({ params }: Props) { const { lang, brand } = await params, b = await getSubBrand(brand, lang); return b ? seo({ lang, path: `/${b.slug}`, title: b.seo?.title || `${b.name}: ${b.tagline}`, description: b.seo?.description || b.story, image: `/renders/og-${b.slug}.jpg` }) : {}; }

const STUDIO: Record<string, "mala" | "poshak" | "gift-set"> = { malas: "mala", vastra: "poshak", itra: "gift-set" };
export default async function Brand({ params }: Props) {
  const { lang, brand } = await params, b = await getSubBrand(brand, lang);
  if (!b) notFound();
  const d = t(lang), items = await getProducts(lang, { subBrand: b.slug }), l = line(b.slug), trail: [string, string][] = [[b.name, `/${b.slug}`]], kind = STUDIO[b.slug];
  return (
    <>
      <section className="relative overflow-hidden text-white" style={{ background: `radial-gradient(52% 70% at 72% 58%, color-mix(in srgb, ${l.main} 58%, ${l.deep}), ${l.deep} 78%)` }}>
        <div className="wrap grid min-h-[86svh] items-center gap-4 pt-24 pb-10 md:grid-cols-2">
          <div className="order-2 pb-6 md:order-1">
            <Crumbs lang={lang} items={trail} dark />
            <h1 className="mt-4 text-[clamp(3.2rem,8vw,6.8rem)]">{b.name}</h1>
            <p className="font-display text-2xl md:text-3xl">{b.tagline}</p>
            <p className="mt-4 max-w-md text-lg">{b.story}</p>
            {kind && <Link href={href(lang, `/studio/${kind}`)} className="btn btn-gold mt-6">{d.studio[kind === "gift-set" ? "gift" : kind]}</Link>}
          </div>
          <div className="order-1 h-[46svh] md:order-2 md:h-[74svh]"><LiveProduct spec={{ kind: b.slug }} image={`/renders/line-${b.slug}.webp`} alt={`${b.name}: ${b.tagline}`} hint={d.product.drag} /></div>
        </div>
      </section>
      <section className="wrap py-20"><h2 className="sr-only">{d.nav.shop}</h2><p className="mb-8 text-soft">{d.shop.count(items.length)}</p>{items.length ? <Grid items={items} lang={lang} /> : <p>{d.shop.empty}</p>}</section>
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} /><Ld data={listLd(lang, b.name, items)} />
    </>
  );
}
