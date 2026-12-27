import type { Metadata } from "next";
import { BRAND, SITE_LIVE, SITE_URL } from "@/brand/brand";
import { href, type Lang } from "@/i18n";
import { getSiteImage } from "./api";
import { productPath } from "./paths";
import type { Granth, Post, Product, Quote, Yatra } from "./types";

export const abs = (p: string) => (/^https?:/.test(p) ? p : SITE_URL + encodeURI(decodeURI(p)));
/** A picture cut to the size that WhatsApp, Facebook and Google expect. */
const ogImage = (src: string) => `${SITE_URL}/render/og?src=${encodeURIComponent(src)}`;
const clip = (s: string, n = 158) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n)) + "…");

/** One place for title, canonical, hreflang, Open Graph and Twitter tags. */
export async function seo(o: { lang: Lang; path: string; title: string; description: string; image?: string; absolute?: boolean; type?: "website" | "article"; noindex?: boolean; alternates?: Partial<Record<Lang, string>>; published?: string; modified?: string }): Promise<Metadata> {
  const alt = o.alternates ?? { en: o.path, hi: o.path };
  const languages: Record<string, string> = {};
  if (alt.en) languages["en-IN"] = abs(href("en", alt.en));
  if (alt.hi) languages["hi-IN"] = abs(href("hi", alt.hi));
  languages["x-default"] = languages["en-IN"] ?? languages["hi-IN"];
  const url = abs(href(o.lang, o.path)), images = [{ url: ogImage(o.image ?? (await getSiteImage("shared-link", o.lang)).url), width: 1200, height: 630 }], description = clip(o.description);
  return {
    title: o.absolute ? { absolute: o.title } : o.title, description,
    alternates: { canonical: url, languages },
    robots: SITE_LIVE && !o.noindex ? { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } } : { index: false, follow: !o.noindex },
    openGraph: { type: o.type ?? "website", url, siteName: BRAND[o.lang], title: o.title, description, images, locale: o.lang === "hi" ? "hi_IN" : "en_IN", ...(o.type === "article" ? { publishedTime: o.published, modifiedTime: o.modified } : {}) } as Metadata["openGraph"],
    twitter: { card: "summary_large_image", title: o.title, description, images },
  };
}

const org = { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: BRAND.en, alternateName: BRAND.hi, url: SITE_URL, logo: abs("/brand/logo-512.png") };
export const orgLd = (lang: Lang) => ({ "@context": "https://schema.org", "@graph": [org, { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: BRAND[lang], alternateName: BRAND[lang === "en" ? "hi" : "en"], inLanguage: ["en-IN", "hi-IN"], publisher: { "@id": org["@id"] } }] });
export const crumbsLd = (lang: Lang, items: [string, string][]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(href(lang, path)) })) });
export const listLd = (lang: Lang, name: string, ps: Product[]) => ({ "@context": "https://schema.org", "@type": "ItemList", name, numberOfItems: ps.length, itemListElement: ps.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(href(lang, productPath(p))), name: p.name })) });

export function productLd(lang: Lang, p: Product) {
  const url = abs(href(lang, productPath(p)));
  const offer = (v: Product["variants"][number]) => ({ "@type": "Offer", sku: v.sku, url, priceCurrency: "INR", price: v.price, availability: `https://schema.org/${v.inStock ? "InStock" : "OutOfStock"}`, itemCondition: "https://schema.org/NewCondition", seller: { "@id": org["@id"] } });
  const base = { name: p.name, description: p.description, ...(p.images.length ? { image: p.images.map((i) => abs(i.url)) } : {}), brand: { "@type": "Brand", name: `${p.subBrand.name} by ${BRAND.en}` }, category: p.subBrand.name };
  if (p.variants.length < 2) return { "@context": "https://schema.org", "@type": "Product", ...base, sku: p.variants[0]?.sku, offers: p.variants[0] && offer(p.variants[0]) };
  return { "@context": "https://schema.org", "@type": "ProductGroup", ...base, url, productGroupID: p.slug, variesBy: "https://schema.org/size", hasVariant: p.variants.map((v) => ({ "@type": "Product", name: `${p.name}, ${v.name}`, size: v.name, sku: v.sku, ...(base.image ? { image: base.image[0] } : {}), description: p.description, offers: offer(v) })) };
}
const nested = (o: { slug: string; subBrand: { slug: string } }) => `/${o.subBrand.slug}/${o.slug}`;
export const tripLd = (lang: Lang, y: Yatra, image: string) => ({ "@context": "https://schema.org", "@type": "TouristTrip", name: y.name, description: y.description, url: abs(href(lang, nested(y))), image: abs(y.images[0]?.url ?? image), provider: { "@id": org["@id"] }, itinerary: { "@type": "ItemList", itemListElement: y.itinerary.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.title, description: s.text })) } });
export const bookLd = (lang: Lang, g: Granth) => ({ "@context": "https://schema.org", "@type": "Book", name: g.name, description: g.description, url: abs(href(lang, nested(g))), ...(g.author ? { author: { "@type": "Person", name: g.author } } : {}) });
export const articleLd = (lang: Lang, p: Post) => ({ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, image: abs(p.cover?.url ?? "/kunj/hero/og.jpg"), datePublished: p.publishedAt, dateModified: p.updatedAt, inLanguage: lang === "hi" ? "hi-IN" : "en-IN", mainEntityOfPage: abs(href(lang, `/blog/${p.slug}`)), author: { "@type": "Organization", name: p.author || BRAND.en, url: SITE_URL }, publisher: org });
