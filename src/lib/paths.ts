import type { Product, Quote } from "./types";

export const productPath = (p: Pick<Product, "slug" | "subBrand">) => `/${p.subBrand.slug}/${p.slug}`;
export const linePath = (l: Quote["lines"][number], brand: string) => `/${brand}/${l.productSlug}`;
