import { PRODUCTS } from "@/data/catalog";
import type { SceneSpec } from "@/three/models";
import type { Product } from "./types";

/** Which 3D model stands in for a product. Real GLB models and photos from the CRM take over when they exist. */
export function sceneFor(p: Pick<Product, "slug" | "configurator"> & { subBrand: { slug: string } }): SceneSpec {
  const known = PRODUCTS.find((x) => x.slug === p.slug);
  if (known) return known.scene;
  return p.configurator === "gift-set" ? { kind: "gift" } : { kind: p.subBrand.slug };
}
const RENDERED = new Set(PRODUCTS.map((p) => p.slug));
export const imageFor = (p: Pick<Product, "slug" | "images" | "subBrand">) =>
  p.images?.[0]?.url ?? (RENDERED.has(p.slug) ? `/renders/${p.slug}.webp` : `/renders/line-${p.subBrand.slug}.webp`);
