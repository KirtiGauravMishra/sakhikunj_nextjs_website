import "server-only";
import { CONTENT } from "@/data/catalog";
import { POSTS } from "@/data/posts";
import { BUILT_IN, GLOW, type ApiScene, type Scene } from "@/data/scenes";
import { SITE_IMAGES, type SiteImage } from "@/data/site-images";
import type { Lang } from "@/i18n";
import type { CartItem, Chapter, Granth, Post, PostCard, Product, Quote, Seva, SubBrand, Yatra } from "./types";

const API = process.env.API_URL;
export const usingSamples = !API;

/** The last good answer to each question, kept so that pages stay up while the API is away. */
const lastGood = new Map<string, unknown>();
/** Returns null for 404. When the API does not answer, gives its last good answer; with none, throws, and the calm error page shows. */
async function get<T>(path: string, lang: Lang, tags: string[]): Promise<T | null> {
  const url = `${API}${path}${path.includes("?") ? "&" : "?"}lang=${lang}`;
  try {
    const res = await fetch(url, { next: { revalidate: 3600, tags } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
    const data = await res.json() as T;
    if (lastGood.size > 3000) lastGood.clear();
    lastGood.set(url, data);
    return data;
  } catch (e) {
    if (lastGood.has(url)) { console.warn(`API away, showing the last good answer for ${path}`); return lastGood.get(url) as T; }
    throw e;
  }
}

/** Reads every page of a list, or stops at `max`. */
async function pages<T>(path: string, g: Lang, tags: string[], max = Infinity): Promise<T[]> {
  const first = await get<{ items: T[]; pages: number }>(path, g, tags);
  if (!first) return [];
  const rest = first.items.length < max && first.pages > 1 ? await Promise.all(Array.from({ length: first.pages - 1 }, (_, i) => get<{ items: T[] }>(`${path}&page=${i + 2}`, g, tags))) : [];
  return [...first.items, ...rest.flatMap((r) => r?.items ?? [])];
}

/* ---- samples ---- */
const DATE = "2026-12-26T00:00:00Z";
/** Picks one language out of every { en, hi } pair in the starter content. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function say(x: any, g: Lang): any {
  if (Array.isArray(x)) return x.map((y) => say(y, g));
  if (x && typeof x === "object") return "en" in x && "hi" in x ? x[g] || x.en : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, say(v, g)]));
  return x;
}
type Raw = { slug: string; subBrand: string; subKunj: string };
function placed(x: Raw, g: Lang) {
  const k = CONTENT.kunjs.find((b) => b.slug === x.subBrand)!, s = k.subKunjs.find((y) => y.slug === x.subKunj);
  const o = say(x, g);
  return { ...o, id: x.slug, subBrand: { slug: k.slug, name: k.name[g] }, subKunj: s ? { slug: s.slug, name: s.name[g] } : null, updatedAt: DATE };
}
const productOf = (p: (typeof CONTENT.products)[number], g: Lang): Product => {
  const o = placed(p, g), variants = o.variants.map((v: { stock: number }) => ({ ...v, inStock: v.stock > 0, stockLeft: null })), low = [...variants].sort((x, y) => x.price - y.price)[0];
  return { ...o, variants, price: low.price, mrp: low.mrp, inStock: variants.some((v: { inStock: boolean }) => v.inStock), seo: undefined };
};
const cardOf = (p: (typeof POSTS)[number], g: Lang): PostCard => {
  const c = p[g];
  return { id: p.id, lang: g, slug: c.slug, title: c.title, excerpt: c.excerpt, cover: { url: p.cover, alt: c.title }, category: { slug: p.category.slug, name: p.category[g] }, tags: [], author: "Sakhi Kunj", readingMinutes: Math.max(2, Math.round(c.html.replace(/<[^>]+>/g, " ").split(/\s+/).length / 190)), publishedAt: p.date, updatedAt: p.date };
};

/* ---- reads ---- */
export async function getSubBrands(g: Lang): Promise<SubBrand[]> {
  return API ? ((await get<SubBrand[]>("/sub-brands", g, ["sub-brands"])) ?? []) : CONTENT.kunjs.map((b) => say(b, g) as SubBrand);
}
export async function getSubBrand(slug: string, g: Lang) { return (await getSubBrands(g)).find((b) => b.slug === slug) ?? null; }

export async function getSiteImage(key: SiteImage, lang: Lang): Promise<{ url: string; alt: string }> {
  const live = API ? await get<Record<string, { url: string; alt: string }>>("/site-images", lang, ["site-images"]).catch(() => null) : null;
  return live?.[key] ?? { url: SITE_IMAGES[key], alt: "" };
}
/** The picture of the first of these places that has one: "tulsi--kanthi", "tulsi", and at last the grove itself. */
export async function getScene(...keys: string[]): Promise<Scene> {
  const live = API ? await get<Record<string, ApiScene>>("/scenes", "en", ["scenes"]).catch(() => null) : null;
  for (const k of keys) {
    const s = live?.[k], wide = s?.wide ?? s?.tall;
    if (s && wide) return { glow: s.glow || GLOW, wide, tall: s.tall };
    if (BUILT_IN[k]) return BUILT_IN[k];
  }
  return BUILT_IN.hero;
}
/** Where to look for the picture of something inside a kunj. */
export const placesOf = (x: { subBrand: { slug: string }; subKunj?: { slug: string } | null }) => [...(x.subKunj ? [`${x.subBrand.slug}--${x.subKunj.slug}`] : []), x.subBrand.slug];

export async function getProducts(g: Lang, f: { subBrand?: string; subKunj?: string; featured?: boolean; limit?: number } = {}): Promise<Product[]> {
  if (API) {
    const q = new URLSearchParams({ limit: String(f.limit ?? 100) });
    if (f.subBrand) q.set("subBrand", f.subBrand);
    if (f.subKunj) q.set("subKunj", f.subKunj);
    if (f.featured) q.set("featured", "true");
    return pages<Product>(`/products?${q}`, g, ["products"], f.limit);
  }
  return CONTENT.products.filter((p) => (!f.subBrand || p.subBrand === f.subBrand) && (!f.subKunj || p.subKunj === f.subKunj) && (!f.featured || p.featured)).slice(0, f.limit).map((p) => productOf(p, g));
}
export async function getProduct(slug: string, g: Lang): Promise<Product | null> {
  if (API) return get<Product>(`/products/${encodeURIComponent(slug)}`, g, ["products", `product:${slug}`]);
  const p = CONTENT.products.find((x) => x.slug === slug);
  return p ? productOf(p, g) : null;
}
export async function getRelated(p: Product, g: Lang): Promise<Product[]> {
  if (API) return (await get<Product[]>(`/products/${encodeURIComponent(p.slug)}/related`, g, ["products"])) ?? [];
  const all = await getProducts(g);
  return [...all.filter((x) => x.subBrand.slug === p.subBrand.slug), ...all.filter((x) => x.featured)].filter((x, i, a) => x.slug !== p.slug && a.findIndex((y) => y.slug === x.slug) === i).slice(0, 4);
}
async function list<T>(what: "yatras" | "sevas" | "granths", g: Lang): Promise<T[]> {
  return API ? pages<T>(`/${what}?limit=100`, g, [what]) : CONTENT[what].map((x) => placed(x, g) as T);
}
async function one<T extends { slug: string }>(what: "yatras" | "sevas" | "granths", slug: string, g: Lang): Promise<T | null> {
  return API ? get<T>(`/${what}/${encodeURIComponent(slug)}`, g, [what, `${what.slice(0, -1)}:${slug}`]) : ((await list<T>(what, g)).find((x) => x.slug === slug) ?? null);
}
export const getYatras = (g: Lang) => list<Yatra>("yatras", g);
export const getSevas = (g: Lang) => list<Seva>("sevas", g);
export const getGranths = (g: Lang) => list<Granth>("granths", g);
export const getYatra = (slug: string, g: Lang) => one<Yatra>("yatras", slug, g);
export const getSeva = (slug: string, g: Lang) => one<Seva>("sevas", slug, g);
export const getGranth = (slug: string, g: Lang) => one<Granth>("granths", slug, g);
export async function getChapter(slug: string, n: number, g: Lang): Promise<Chapter | null> {
  if (API) return get<Chapter>(`/granths/${encodeURIComponent(slug)}/chapters/${n}`, g, ["granths", `granth:${slug}`]);
  const b = CONTENT.granths.find((x) => x.slug === slug), i = b?.chapters.findIndex((c) => c.number === n) ?? -1;
  return b && i >= 0 ? { ...say(b.chapters[i], g), granth: { slug, name: b.name[g] }, previous: b.chapters[i - 1]?.number ?? null, next: b.chapters[i + 1]?.number ?? null } : null;
}
export async function getPosts(g: Lang, limit = 50): Promise<PostCard[]> {
  if (API) return (await get<{ items: PostCard[] }>(`/blog/posts?limit=${limit}`, g, ["blog"]))?.items ?? [];
  return POSTS.map((p) => cardOf(p, g)).slice(0, limit);
}
/** A story may name a piece that is hidden for now: its words stay, the link goes. */
async function withoutDeadLinks(html: string, g: Lang) {
  const links = [...new Set([...html.matchAll(/<a [^>]*href="((?:\/hi)?\/([a-z0-9-]+)\/([a-z0-9-]+))\/?"/g)].map((m) => m[1]))], brands = await getSubBrands(g);
  for (const link of links) {
    const [brand, slug] = link.replace(/^\/hi\//, "/").slice(1).split("/"), kunj = brands.find((b) => b.slug === brand);
    if (!kunj || kunj.subKunjs.some((s) => s.slug === slug)) continue;
    const found = await getProduct(slug, g) ?? (kunj.kind === "yatra" ? await getYatra(slug, g) : kunj.kind === "seva" ? await getSeva(slug, g) : kunj.kind === "granth" ? await getGranth(slug, g) : null);
    if (!found) html = html.replace(new RegExp(`<a [^>]*href="${link}/?"[^>]*>(.*?)</a>`, "gs"), "$1");
  }
  return html;
}
export async function getPost(slug: string, g: Lang): Promise<Post | null> {
  if (API) { const p = await get<Post>(`/blog/posts/${encodeURIComponent(slug)}`, g, ["blog", `post:${slug}`]); return p && { ...p, html: await withoutDeadLinks(p.html, g) }; }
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
