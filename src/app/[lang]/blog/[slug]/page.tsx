import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { Crumbs, Ld, Shelf, StoryCard, storyScene } from "@/components/bits";
import { href, LANGS, t, type Lang } from "@/i18n";
import { getPost, getPosts } from "@/lib/api";
import { articleLd, crumbsLd, seo } from "@/lib/seo";
export const revalidate = 3600;
type Props = { params: Promise<{ lang: Lang; slug: string }> };
export async function generateStaticParams() { return (await Promise.all(LANGS.map(async (lang) => (await getPosts(lang)).map((p) => ({ lang, slug: p.slug }))))).flat(); }
export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params, p = await getPost(decodeURIComponent(slug), lang);
  if (!p) return {};
  const alternates = Object.fromEntries(Object.entries({ [lang]: p.slug, ...p.alternates }).filter(([, s]) => s).map(([k, s]) => [k, `/blog/${s}`]));
  return seo({ lang, path: `/blog/${p.slug}`, title: p.seo.title, description: p.seo.description, image: p.seo.ogImage || (p.cover && !p.cover.url.startsWith("/renders") ? p.cover.url : undefined), type: "article", alternates, published: p.publishedAt, modified: p.updatedAt });
}
export default async function Story({ params }: Props) {
  const { lang, slug } = await params, p = await getPost(decodeURIComponent(slug), lang);
  if (!p) notFound();
  // An address that was changed in the CRM keeps its ranking.
  if (p.slug !== decodeURIComponent(slug)) permanentRedirect(href(lang, `/blog/${encodeURIComponent(p.slug)}`));
  const d = t(lang), trail: [string, string][] = [[d.nav.blog, "/blog"], [p.title, `/blog/${p.slug}`]], date = new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(new Date(p.publishedAt));
  return (
    <>
      <article>
        <header data-dark data-hero className="relative flex min-h-[82svh] items-end overflow-hidden bg-tamal text-white">
          <Image src={p.cover?.url ?? storyScene(p.slug)} alt={p.cover?.alt ?? ""} fill priority sizes="100vw" className={`object-cover ${p.cover ? "" : "framed"}`} />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(6_22_23/.95),rgb(6_22_23/.6)_42%,rgb(6_22_23/.1)_78%)]" />
          <div className="wrap relative pt-32 pb-12 md:pb-20"><Crumbs lang={lang} items={trail} dark /><h1 className="t-page mt-5 max-w-4xl">{p.title}</h1><p className="mt-4 max-w-2xl text-xl">{p.excerpt}</p><p className="mt-5 text-gaur">{p.author}, <time dateTime={p.publishedAt}>{date}</time>, {d.blog.read(p.readingMinutes)}</p></div>
        </header>
        <div className="wrap grid gap-10 py-16 lg:grid-cols-[15rem_minmax(0,44rem)] lg:gap-20">
          {p.toc.length > 1 ? <nav aria-label={d.blog.toc} className="lg:sticky lg:top-28 lg:self-start"><p className="mb-2 font-semibold">{d.blog.toc}</p><ol>{p.toc.filter((x) => x.level === 2).map((x) => <li key={x.id}><a className="block py-1.5 text-soft hover:text-gulal" href={`#${x.id}`}>{x.text}</a></li>)}</ol></nav> : <div />}
          {/* The API sanitises post HTML before it is stored. */}
          <div className="prose-kunj" dangerouslySetInnerHTML={{ __html: p.html }} />
        </div>
      </article>
      {p.relatedProducts.length > 0 && <section className="wrap pb-24"><Shelf items={p.relatedProducts} lang={lang} title={d.blog.shop} /></section>}
      {p.relatedPosts.length > 0 && <section className="wrap pb-24"><h2 className="t-sec mb-8">{d.blog.more}</h2><div className="grid gap-8 md:grid-cols-2">{p.relatedPosts.map((x) => <StoryCard key={x.id} p={x} lang={lang} />)}</div></section>}
      <Ld data={articleLd(lang, p)} /><Ld data={crumbsLd(lang, [[d.crumbs, "/"], ...trail])} />
    </>
  );
}
