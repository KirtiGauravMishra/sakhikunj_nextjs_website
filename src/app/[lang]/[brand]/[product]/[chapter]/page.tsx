import { notFound } from "next/navigation";
import { ChapterPage } from "@/components/places";
import { LANGS, t, type Lang } from "@/i18n";
import { getChapter, getGranth, getGranths, getSubBrand } from "@/lib/api";
import { seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang; brand: string; product: string; chapter: string }> };
async function find({ lang, brand, product, chapter }: Awaited<Props["params"]>) {
  if (!/^\d{1,4}$/.test(chapter) || (await getSubBrand(brand, lang))?.kind !== "granth") return null;
  const slug = decodeURIComponent(product), [x, c] = await Promise.all([getGranth(slug, lang), getChapter(slug, Number(chapter), lang)]);
  return x && c && x.subBrand.slug === brand ? { x, c } : null;
}
export async function generateStaticParams() { const all = await getGranths("en"); return LANGS.flatMap((lang) => all.flatMap((g) => g.chapters.map((c) => ({ lang, brand: g.subBrand.slug, product: g.slug, chapter: String(c.number) })))); }
export async function generateMetadata({ params }: Props) {
  const p = await params, f = await find(p);
  return f ? seo({ lang: p.lang, path: `/${p.brand}/${f.x.slug}/${f.c.number}`, title: `${f.x.name}, ${t(p.lang).granth.chapter(f.c.number)}: ${f.c.title}`, description: f.c.verses[0]?.meaning ?? f.x.description }) : {};
}
export default async function Page({ params }: Props) { const p = await params, f = await find(p); if (!f) notFound(); return <ChapterPage {...f} lang={p.lang} />; }
