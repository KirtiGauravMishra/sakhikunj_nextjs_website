/** One of the eight kunjs. `kind` picks what is inside it. */
export type SubKunj = { slug: string; name: string; tagline: string; imageUrl?: string | null };
export type SubBrand = { slug: string; name: string; tagline: string; story: string; kind: "shop" | "yatra" | "granth" | "seva"; imageUrl?: string | null; subKunjs: SubKunj[]; seo?: { title: string; description: string } };
export type Variant = { sku: string; name: string; price: number; mrp: number; inStock: boolean; stockLeft: number | null };
export type Product = {
  id: string; slug: string; name: string; tagline: string; description: string; highlights: string[];
  subBrand: { slug: string; name: string }; subKunj?: { slug: string; name: string } | null; category: string; images: { url: string; alt: string }[];
  configurator: "mala" | "poshak" | "gift-set" | "bhog" | null; variants: Variant[]; price: number; mrp: number;
  inStock: boolean; featured: boolean; tags: string[]; seo?: { title: string; description: string }; updatedAt: string;
};
export type PostCard = {
  id: string; lang: string; slug: string; title: string; excerpt: string; cover: { url: string; alt: string } | null;
  category: { slug: string; name: string }; tags: string[]; author: string; readingMinutes: number; publishedAt: string; updatedAt: string;
};
export type Post = PostCard & {
  html: string; toc: { id: string; text: string; level: number }[]; seo: { title: string; description: string; ogImage?: string };
  alternates: { en?: string; hi?: string }; relatedProducts: Product[]; relatedPosts: PostCard[];
};
export type CartItem = { sku: string; quantity: number; customization?: Record<string, unknown> };
export type Quote = {
  lines: { sku: string; productSlug: string; name: string; variantName: string; imageUrl: string | null; unitPrice: number; quantity: number; lineTotal: number; available: boolean; customization?: Record<string, unknown> | null }[];
  subtotal: number; discount: number; shipping: number; total: number;
  coupon: { code: string; applied: boolean; message: string } | null; freeShippingAbove: number; canCheckout: boolean;
};
export type Order = {
  number: string; status: string; lines: Quote["lines"]; subtotal: number; discount: number; shipping: number; total: number;
  timeline: { status: string; at: string; note?: string }[]; tracking: { courier: string; awb: string; url: string } | null; createdAt: string;
};
type Base = { id: string; slug: string; name: string; tagline: string; description: string; subBrand: { slug: string; name: string }; subKunj?: { slug: string; name: string } | null; images: { url: string; alt: string }[]; featured: boolean; tags: string[]; seo?: { title: string; description: string }; updatedAt: string };
export type Yatra = Base & { days: number; nights: number; places: string[]; onFoot: boolean; season: string; priceFrom: number | null; itinerary: { title: string; text: string }[]; includes: string[]; excludes: string[]; goodToKnow: string[]; departures: { date: string; seatsLeft: number | null }[] };
export type Seva = Base & { by: "dhan" | "tan" | "man"; place: string; options: { key: string; name: string; amount: number }[]; customAmountFrom: number | null; steps: string[]; videoPromise: boolean; need: { note: string; goal: number | null; until: string | null } | null };
export type Granth = Base & { author: string; language: string; productSlug: string | null; chapters: { number: number; title: string }[] };
export type Chapter = { granth: { slug: string; name: string }; number: number; title: string; verses: { number: string; text: string; meaning: string }[]; previous: number | null; next: number | null };
export type Request = { number: string; kind: "yatra" | "seva"; status: string; item: { slug: string; name: string }; optionName: string | null; amount: number | null; people: number | null; date: string | null; inNameOf: string | null; updates: { at: string; note: string; videoUrl: string | null }[]; createdAt: string };
/** One line of the search index: type, name, second line, path, image, price in rupees, and words to match but not show. */
export type Hit = { t: "piece" | "yatra" | "seva" | "granth" | "kunj" | "story"; n: string; s: string; p: string; i?: string; m?: number; k?: string };
