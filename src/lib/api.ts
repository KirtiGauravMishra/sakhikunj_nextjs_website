import "server-only";
import { PRODUCTS, SUB_BRANDS } from "@/data/catalog";
import { POSTS } from "@/data/posts";
import type { Lang } from "@/i18n";
import type { CartItem, Post, PostCard, Product, Quote, SubBrand } from "./types";

const API = process.env.API_URL;
export const usingSamples = !API;

/** Returns null for 404. Any other failure throws, so ISR keeps serving the last good page. */
async function get<T>(path: string, lang: Lang, tags: string[]): Promise<T | null> {
  const res = await fetch(`${API}${path}${path.includes("?") ? "&" : "?"}lang=${lang}`, { next: { revalidate: 3600, tags } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return res.json();
}

/* ---- samples ---- */
const brandOf = (b: (typeof SUB_BRANDS)[number], g: Lang): SubBrand => ({ slug: b.slug, name: b.name[g], tagline: b.tagline[g], story: b.story[g], kind: b.kind, subKunjs: b.subKunjs.map((s) => ({ slug: s.slug, name: s.name[g], tagline: s.tagline[g] })), seo: { title: `${b.name[g]}: ${b.tagline[g]}`, description: b.story[g] } });
const productOf = (p: (typeof PRODUCTS)[number], g: Lang): Product => ({
  id: p.slug, slug: p.slug, name: p.name[g], tagline: p.tagline[g], description: p.description[g], highlights: p.highlights.map((h) => h[g]),
  subBrand: { slug: p.sub, name: SUB_BRANDS.find((b) => b.slug === p.sub)!.name[g] }, subKunj: { slug: p.inner, name: SUB_BRANDS.find((b) => b.slug === p.sub)!.subKunjs.find((s) => s.slug === p.inner)!.name[g] }, category: p.cat, images: [], configurator: p.configurator ?? null,
  variants: p.variants.map(([sku, name, price, mrp]) => ({ sku, name: name[g], price, mrp, inStock: true, stockLeft: null })),
  price: p.variants[0][2], mrp: p.variants[0][3], inStock: true, featured: !!p.featured, tags: [], updatedAt: "2026-12-26T00:00:00Z",
  seo: { title: `${p.name[g]}: ${p.tagline[g]}`, description: p.description[g] },
});
const cardOf = (p: (typeof POSTS)[number], g: Lang): PostCard => {
  const c = p[g];
  return { id: p.id, lang: g, slug: c.slug, title: c.title, excerpt: c.excerpt, cover: { url: p.cover, alt: c.title }, category: { slug: p.category.slug, name: p.category[g] }, tags: [], author: "Sakhi Kunj", readingMinutes: Math.max(2, Math.round(c.html.replace(/<[^>]+>/g, " ").split(/\s+/).length / 190)), publishedAt: p.date, updatedAt: p.date };
};

/* ---- reads ---- */
export async function getSubBrands(g: Lang): Promise<SubBrand[]> {
  return API ? ((await get<SubBrand[]>("/sub-brands", g, ["sub-brands"])) ?? []) : SUB_BRANDS.map((b) => brandOf(b, g));
}
export async function getSubBrand(slug: string, g: Lang) { return (await getSubBrands(g)).find((b) => b.slug === slug) ?? null; }

export async function getProducts(g: Lang, f: { subBrand?: string; subKunj?: string; featured?: boolean; limit?: number } = {}): Promise<Product[]> {
  if (API) {
    const q = new URLSearchParams({ limit: String(f.limit ?? 100) });
    if (f.subBrand) q.set("subBrand", f.subBrand);
    if (f.subKunj) q.set("subKunj", f.subKunj);
    if (f.featured) q.set("featured", "true");
    return (await get<{ items: Product[] }>(`/products?${q}`, g, ["products"]))?.items ?? [];
  }
  return PRODUCTS.filter((p) => (!f.subBrand || p.sub === f.subBrand) && (!f.subKunj || p.inner === f.subKunj) && (!f.featured || p.featured)).slice(0, f.limit).map((p) => productOf(p, g));
}
export async function getProduct(slug: string, g: Lang): Promise<Product | null> {
  if (API) return get<Product>(`/products/${encodeURIComponent(slug)}`, g, ["products", `product:${slug}`]);
  const p = PRODUCTS.find((x) => x.slug === slug);
  return p ? productOf(p, g) : null;
}
export async function getRelated(p: Product, g: Lang): Promise<Product[]> {
  if (API) return (await get<Product[]>(`/products/${encodeURIComponent(p.slug)}/related`, g, ["products"])) ?? [];
  const all = await getProducts(g);
  return [...all.filter((x) => x.subBrand.slug === p.subBrand.slug), ...all.filter((x) => x.featured)].filter((x, i, a) => x.slug !== p.slug && a.findIndex((y) => y.slug === x.slug) === i).slice(0, 4);
}
export async function getPosts(g: Lang, limit = 50): Promise<PostCard[]> {
  if (API) return (await get<{ items: PostCard[] }>(`/blog/posts?limit=${limit}`, g, ["blog"]))?.items ?? [];
  return POSTS.map((p) => cardOf(p, g)).slice(0, limit);
}
export async function getPost(slug: string, g: Lang): Promise<Post | null> {
  if (API) return get<Post>(`/blog/posts/${encodeURIComponent(slug)}`, g, ["blog", `post:${slug}`]);
  const p = POSTS.find((x) => x[g].slug === slug);
  if (!p) return null;
  const toc = [...p[g].html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map((m) => ({ id: m[1], text: m[2], level: 2 }));
  const related = await Promise.all(p.products.map((s) => getProduct(s, g)));
  return { ...cardOf(p, g), html: p[g].html, toc, seo: { title: p[g].seoTitle, description: p[g].excerpt }, alternates: { en: p.en.slug, hi: p.hi.slug }, relatedProducts: related.filter((x) => x !== null), relatedPosts: POSTS.filter((x) => x.id !== p.id).slice(0, 2).map((x) => cardOf(x, g)) };
}
export async function getSitemapPosts(): Promise<{ alternates: { en?: string; hi?: string }; updatedAt: string }[]> {
  if (API) return (await get<{ alternates: { en?: string; hi?: string }; updatedAt: string }[]>("/blog/sitemap", "en", ["blog"])) ?? [];
  return POSTS.map((p) => ({ alternates: { en: p.en.slug, hi: p.hi.slug }, updatedAt: p.date }));
}

/** Prices always come from the server: from the API when it is connected, else from the sample catalogue. */
export async function getQuote(body: { items: CartItem[]; couponCode?: string }, g: Lang): Promise<Quote> {
  if (API) {
    const res = await fetch(`${API}/cart/quote?lang=${g}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
    if (!res.ok) throw new Error(`quote ${res.status}`);
    return res.json();
  }
  const all = await getProducts(g);
  const lines: Quote["lines"] = [];
  for (const it of body.items) {
    const p = all.find((x) => x.variants.some((v) => v.sku === it.sku)), v = p?.variants.find((x) => x.sku === it.sku);
    if (!p || !v) continue;
    const quantity = Math.min(20, Math.max(1, Math.floor(Number(it.quantity)) || 1));
    lines.push({ sku: v.sku, productSlug: p.slug, name: p.name, variantName: v.name, imageUrl: null, unitPrice: v.price, quantity, lineTotal: v.price * quantity, available: true, customization: it.customization ?? null });
  }
  const subtotal = lines.reduce((s, x) => s + x.lineTotal, 0);
  return { lines, subtotal, discount: 0, shipping: 0, total: subtotal, coupon: null, freeShippingAbove: 0, canCheckout: false };
}
