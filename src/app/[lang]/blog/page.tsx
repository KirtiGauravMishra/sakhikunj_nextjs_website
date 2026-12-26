import { StoryCard } from "@/components/bits";
import { t, type Lang } from "@/i18n";
import { getPosts } from "@/lib/api";
import { seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, d = t(lang).blog; return seo({ lang, path: "/blog", title: d.title, description: d.desc }); }
export default async function Blog({ params }: Props) {
  const { lang } = await params, d = t(lang).blog, posts = await getPosts(lang);
  return <div className="wrap pt-32 pb-28"><h1 className="text-[clamp(2.6rem,6vw,4.8rem)]">{d.title}</h1><p className="mt-3 mb-12 max-w-xl text-xl text-soft">{d.desc}</p>{posts.length ? <div className="grid gap-x-8 gap-y-14 md:grid-cols-3">{posts.map((p, i) => <StoryCard key={p.id} p={p} lang={lang} wide={i === 0} />)}</div> : <p>{d.none}</p>}</div>;
}
