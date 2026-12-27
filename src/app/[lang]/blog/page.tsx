import { StoryCard } from "@/components/bits";
import { Scene } from "@/components/places";
import { t, type Lang } from "@/i18n";
import { getPosts, getScene } from "@/lib/api";
import { seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, d = t(lang).blog; return seo({ lang, path: "/blog", title: d.title, description: d.desc }); }
export default async function Blog({ params }: Props) {
  const { lang } = await params, d = t(lang).blog, posts = await getPosts(lang);
  return <><Scene low lang={lang} trail={[[t(lang).nav.blog, "/blog"]]} title={d.title} line={d.desc} scene={await getScene("granth")} /><div className="wrap sec">{posts.length ? <div className="grid gap-x-8 gap-y-14 md:grid-cols-3">{posts.map((p, i) => <StoryCard key={p.id} p={p} lang={lang} wide={i === 0} />)}</div> : <p>{d.none}</p>}</div></>;
}
