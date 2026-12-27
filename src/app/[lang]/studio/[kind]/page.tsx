import { notFound } from "next/navigation";
import { Ld } from "@/components/bits";
import { Studio } from "@/components/studio";
import { ITRAS, STUDIOS, studioPiece } from "@/data/studio";
import { LANGS, t, type Lang } from "@/i18n";
import { getProducts } from "@/lib/api";
import { crumbsLd, seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang; kind: string }> };
export const generateStaticParams = () => LANGS.flatMap((lang) => STUDIOS.map(({ kind }) => ({ lang, kind })));
export async function generateMetadata({ params }: Props) { const { lang, kind } = await params, k = STUDIOS.find((x) => x.kind === kind), s = t(lang).studio; return k ? seo({ lang, path: `/studio/${kind}`, title: s[k.key], description: s.desc }) : {}; }
export default async function StudioKind({ params }: Props) {
  const { lang, kind } = await params, k = STUDIOS.find((x) => x.kind === kind);
  if (!k) notFound();
  const d = t(lang), all = await getProducts(lang), title = d.studio[k.key];
  const photos = Object.fromEntries(ITRAS.flatMap((x) => { const url = all.find((p) => p.slug === x.piece)?.images[0]?.url; return url ? [[x.piece, url]] : []; }));
  return <div className="pt-[4.5rem]"><Studio kind={k.kind} product={studioPiece(all, k.kind)} lang={lang} title={title} photos={k.kind === "gift-set" ? photos : undefined} /><Ld data={crumbsLd(lang, [[d.crumbs, "/"], [d.studio.title, "/studio"], [title, `/studio/${kind}`]])} /></div>;
}
