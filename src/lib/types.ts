/** One of the eight kunjs. `kind` picks what is inside it. */
export type SubKunj = { slug: string; name: string; tagline: string; imageUrl?: string | null };
export type SubBrand = { slug: string; name: string; tagline: string; story: string; kind: "shop" | "yatra" | "granth" | "seva"; imageUrl?: string | null; subKunjs: SubKunj[]; seo: { title: string; description: string } };
export type Variant = { sku: string; name: string; price: number; mrp: number; inStock: boolean; stockLeft: number | null };
export type Product = {
  id: string; slug: string; name: string; tagline: string; description: string; highlights: string[];
  subBrand: { slug: string; name: string }; subKunj?: { slug: string; name: string } | null; category: string; images: { url: string; alt: string }[];
  configurator: "mala" | "poshak" | "gift-set" | "bhog" | null; variants: Variant[]; price: number; mrp: number;
  inStock: boolean; featured: boolean; tags: string[]; seo: { title: string; description: string }; updatedAt: string;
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
