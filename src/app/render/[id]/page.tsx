import { notFound } from "next/navigation";
import { PRODUCTS } from "@/data/catalog";
import { RenderStill } from "./still";
/** Development only: draws one model on a transparent ground. scripts/render-stills.mjs photographs it. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { id } = await params;
  return <RenderStill id={id} spec={id.startsWith("line-") ? { kind: id.slice(5) } : (PRODUCTS.find((p) => p.slug === id)?.scene ?? { kind: "next" })} />;
}
