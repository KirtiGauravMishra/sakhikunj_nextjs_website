import { isLang, type Lang } from "@/i18n";
import { getGranths, getPosts, getProducts, getSevas, getSubBrands, getYatras } from "@/lib/api";
import type { Hit } from "@/lib/types";

type Entry = { slug: string; name: string; tagline: string; subBrand: { slug: string }; images: { url: string }[]; price?: number };
const read = (g: Lang) => Promise.all([getSubBrands(g), getProducts(g), getYatras(g), getSevas(g), getGranths(g)]);

/** Everything a visitor can look for, small enough to search on the device. `k` holds the name in the other language. */
export async function GET(req: Request) {
  const l = new URL(req.url).searchParams.get("lang") ?? "en", lang: Lang = isLang(l) ? l : "en";
  try {
    const [[kunjs, products, yatras, sevas, granths], far, posts] = await Promise.all([read(lang), read(lang === "en" ? "hi" : "en"), getPosts(lang)]);
    const names = new Map(far.flat().map((x) => [x.slug, `${x.name} ${x.tagline}`])), inner = new Map(far[0].flatMap((b) => b.subKunjs.map((s) => [`${b.slug}/${s.slug}`, s.name])));
    const inside = (t: Hit["t"], list: Entry[]): Hit[] => list.map((x) => ({ t, n: x.name, s: x.tagline, p: `/${x.subBrand.slug}/${x.slug}`, i: x.images[0]?.url, m: x.price, k: names.get(x.slug) }));
    const hits: Hit[] = [
      ...inside("piece", products), ...inside("yatra", yatras), ...inside("seva", sevas), ...inside("granth", granths),
      ...kunjs.map((b): Hit => ({ t: "kunj", n: b.name, s: b.tagline, p: `/${b.slug}`, k: names.get(b.slug) })),
      ...kunjs.flatMap((b) => b.subKunjs.map((s): Hit => ({ t: "kunj", n: s.name, s: b.name, p: `/${b.slug}/${s.slug}`, i: s.imageUrl ?? undefined, k: inner.get(`${b.slug}/${s.slug}`) }))),
      ...posts.map((p): Hit => ({ t: "story", n: p.title, s: p.excerpt, p: `/blog/${p.slug}`, i: p.cover?.url })),
    ];
    return Response.json(hits, { headers: { "cache-control": "public, max-age=300, stale-while-revalidate=3600" } });
  } catch { return Response.json({ message: "Unavailable" }, { status: 502 }); }
}
