import { PRODUCTS } from "@/data/catalog";
import { sceneOf } from "@/data/scenes";
import type { SceneSpec } from "@/three/models";
import type { Product } from "./types";

/** Which 3D model stands in for a product. Real GLB models and photos from the CRM take over when they exist. */
export function sceneFor(p: Pick<Product, "slug" | "configurator"> & { subBrand: { slug: string } }): SceneSpec {
  const known = PRODUCTS.find((x) => x.slug === p.slug);
  if (known) return known.scene;
  return p.configurator === "gift-set" ? { kind: "gift" } : { kind: MODEL[p.subBrand.slug] ?? "diya" };
}
const MODEL: Record<string, string> = { shringar: "vastra", sugandh: "itra", tulsi: "malas", "satvik-bhog": "masale", chitrapat: "chitrapat" };
const RENDERED = new Set(PRODUCTS.map((p) => p.slug));
export const imageFor = (p: Pick<Product, "slug" | "images" | "subBrand">) =>
  p.images?.[0]?.url ?? (RENDERED.has(p.slug) ? `/renders/${p.slug}.webp` : `${sceneOf(p.subBrand.slug).dir}/photo.webp`);
