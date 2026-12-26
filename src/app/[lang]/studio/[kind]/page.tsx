import { notFound } from "next/navigation";
import { Crumbs } from "@/components/bits";
import { Studio, type Kind } from "@/components/studio";
import { LANGS, t, type Lang } from "@/i18n";
import { getProducts } from "@/lib/api";
import { seo } from "@/lib/seo";
export const revalidate = 3600;
const KINDS: Record<Kind, { key: "mala" | "poshak" | "gift"; prefer: string }> = { mala: { key: "mala", prefer: "tulsi-kanthi-mala" }, poshak: { key: "poshak", prefer: "gulal-zari-poshak" }, "gift-set": { key: "gift", prefer: "ashtagandh-gift-set" } };
type Props = { params: Promise<{ lang: Lang; kind: string }> };
export const generateStaticParams = () => LANGS.flatMap((lang) => Object.keys(KINDS).map((kind) => ({ lang, kind })));
export async function generateMetadata({ params }: Props) { const { lang, kind } = await params, k = KINDS[kind as Kind], s = t(lang).studio; return k ? seo({ lang, path: `/studio/${kind}`, title: s[k.key], description: s.desc }) : {}; }
export default async function StudioKind({ params }: Props) {
  const { lang, kind } = await params, k = KINDS[kind as Kind];
  if (!k) notFound();
  const d = t(lang).studio, all = (await getProducts(lang)).filter((p) => p.configurator === kind), product = all.find((p) => p.slug === k.prefer) ?? all[0] ?? null;
  return <div className="wrap pt-24 pb-20"><Crumbs lang={lang} items={[[d.title, "/studio"], [d[k.key], `/studio/${kind}`]]} /><div className="mt-5"><Studio kind={kind as Kind} product={product} lang={lang} compact={<h1 className="text-[clamp(2.2rem,4vw,3.6rem)]">{d[k.key]}</h1>} /></div></div>;
}
