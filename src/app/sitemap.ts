import type { MetadataRoute } from "next";
import { href } from "@/i18n";
import { getProducts, getSitemapPosts, getSubBrands } from "@/lib/api";
import { abs, productPath } from "@/lib/seo";
export const revalidate = 3600;

function pair(en: string | undefined, hi: string | undefined, lastModified?: string): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {};
  if (en) languages["en-IN"] = abs(href("en", en));
  if (hi) languages["hi-IN"] = abs(href("hi", hi));
  languages["x-default"] = languages["en-IN"] ?? languages["hi-IN"];
  return [en && languages["en-IN"], hi && languages["hi-IN"]].filter((u): u is string => !!u).map((url) => ({ url, lastModified, alternates: { languages } }));
}
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [brands, products, posts] = await Promise.all([getSubBrands("en"), getProducts("en"), getSitemapPosts()]);
  return [
    ...["/", "/shop", "/studio", "/blog", "/about"].flatMap((p) => pair(p, p)),
    ...brands.flatMap((b) => pair(`/${b.slug}`, `/${b.slug}`)),
    ...[...new Set(products.flatMap((p) => (p.subKunj ? [`/${p.subBrand.slug}/${p.subKunj.slug}`] : [])))].flatMap((p) => pair(p, p)),
    ...products.flatMap((p) => pair(productPath(p), productPath(p), p.updatedAt)),
    ...posts.flatMap((p) => pair(p.alternates.en && `/blog/${p.alternates.en}`, p.alternates.hi && `/blog/${p.alternates.hi}`, p.updatedAt)),
  ];
}
