import Image from "next/image";
import { Crumbs, Grid, Ld } from "@/components/bits";
import { sceneOf } from "@/data/scenes";
import { t, type Lang } from "@/i18n";
import { crumbsLd, listLd } from "@/lib/seo";
import type { Product, SubBrand, SubKunj } from "@/lib/types";

/** A smaller kunj inside one of the eight. */
export function SubKunjPage({ lang, kunj, inner, items }: { lang: Lang; kunj: SubBrand; inner: SubKunj; items: Product[] }) {
  const d = t(lang), trail: [string, string][] = [[kunj.name, `/${kunj.slug}`], [inner.name, `/${kunj.slug}/${inner.slug}`]];
  return (
    <>
      <section className="relative flex min-h-[62svh] items-end overflow-hidden bg-tamal text-white">
        <Image src={inner.imageUrl || `${sceneOf(inner.slug, kunj.slug).dir}/photo.webp`} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(8_26_27/.94),rgb(8_26_27/.25)_70%)]" />
        <div className="wrap relative pt-32 pb-14"><Crumbs lang={lang} items={trail} dark /><h1 className="mt-4 text-[clamp(2.6rem,6vw,5rem)]">{inner.name}</h1><p className="mt-2 font-display text-2xl text-gaur">{inner.tagline}</p></div>
      </section>
      <section className="wrap py-20"><p className="mb-8 text-soft">{d.shop.count(items.length)}</p><Grid items={items} lang={lang} eager={4} /></section>
      <Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} /><Ld data={listLd(lang, inner.name, items)} />
    </>
  );
}
