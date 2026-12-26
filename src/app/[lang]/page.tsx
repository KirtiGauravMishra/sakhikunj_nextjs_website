import Image from "next/image";
import Link from "next/link";
import { line } from "@/brand/brand";
import { Grid, StoryCard } from "@/components/bits";
import { LeadForm } from "@/components/client";
import { Grove } from "@/components/grove";
import { Studio } from "@/components/studio";
import { href, t, type Lang } from "@/i18n";
import { getPosts, getProduct, getProducts, getSubBrands } from "@/lib/api";
import { seo } from "@/lib/seo";
export const revalidate = 3600;

type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, m = t(lang).meta; return seo({ lang, path: "/", title: m.title, description: m.description, absolute: true }); }

export default async function Home({ params }: Props) {
  const { lang } = await params, d = t(lang);
  const [brands, picks, posts, mala] = await Promise.all([getSubBrands(lang), getProducts(lang, { featured: true, limit: 8 }), getPosts(lang, 3), getProduct("tulsi-kanthi-mala", lang)]);
  // The camera visits the petals in the logo's order, so the panels must follow it too.
  const order = ["idols", "itra", "vastra", "malas", "masale", "chitrapat", "divya-darshan"].flatMap((s) => brands.find((b) => b.slug === s) ?? []);
  return (
    <>
      <Grove>
        <section data-stop className="flex min-h-svh items-end pb-[9svh] md:items-center md:pb-0">
          <div className="wrap"><div className="max-w-xl">
            <h1 className="text-[clamp(3.6rem,9.5vw,8rem)] leading-none! text-gaur">{d.hero.h1}</h1>
            <p className="mt-4 font-display text-[clamp(1.6rem,3vw,2.5rem)] leading-tight">{d.hero.line}</p>
            <p className="mt-4 max-w-md text-xl">{d.hero.sub}</p>
            <div className="mt-7 flex flex-wrap gap-3"><a href="#idols" className="btn btn-gold">{d.hero.cta}</a><Link href={href(lang, "/shop")} className="btn btn-line">{d.hero.shop}</Link></div>
          </div></div>
        </section>
        {order.map((b) => (
          <section key={b.slug} id={b.slug} data-stop className="flex min-h-[115svh] items-end pb-[16svh] md:items-center md:pb-0">
            <div className="wrap"><div className="max-w-md">
              <span aria-hidden className="mb-4 block h-1.5 w-16 rounded-full" style={{ background: line(b.slug).main }} />
              <h2 className="text-[clamp(2.9rem,6vw,5.2rem)]">{b.name}</h2>
              <p className="mt-2 font-display text-2xl text-gaur">{b.tagline}</p>
              <p className="mt-3 text-lg">{b.story}</p>
              <Link href={href(lang, `/${b.slug}`)} className="btn btn-gold mt-6">{d.hero.enter}<span className="sr-only">: {b.name}</span></Link>
            </div></div>
          </section>
        ))}
        <section data-stop className="flex min-h-svh items-end pb-[10svh] md:items-center md:pb-0">
          <div className="wrap"><div className="max-w-md">
            <h2 className="text-[clamp(2.6rem,5vw,4.4rem)]">{d.hero.next}</h2>
            <p className="mt-2 font-display text-2xl text-gaur">{d.hero.nextLine}</p>
            <p className="mt-3 mb-6 text-lg">{d.hero.nextStory}</p>
            <LeadForm lang={lang} source="newsletter" interest="eighth-line" label={d.lead.notify} />
          </div></div>
        </section>
      </Grove>

      <section className="wrap py-24 md:py-32">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-[clamp(2.2rem,4.6vw,3.8rem)]">{d.home.picks}</h2><p className="mt-2 text-lg text-soft">{d.home.picksSub}</p></div><Link href={href(lang, "/shop")} className="font-semibold text-gulal underline underline-offset-4">{d.home.all}</Link></div>
        <Grid items={picks} lang={lang} />
      </section>

      <section className="bg-kamal/45 py-20 md:py-28">
        <div className="wrap">
          <Studio kind="mala" product={mala} lang={lang} compact={<div><h2 className="text-[clamp(2.1rem,3.6vw,3.2rem)]">{d.home.studio}</h2><p className="mt-3 text-lg">{d.home.studioSub}</p><Link href={href(lang, "/studio")} className="mt-3 inline-block font-semibold text-gulal-deep underline underline-offset-4">{d.studio.open}</Link></div>} />
        </div>
      </section>

      <section className="wrap py-24 md:py-32">
        <h2 className="text-[clamp(2.2rem,4.6vw,3.8rem)]">{d.home.stories}</h2><p className="mt-2 mb-10 text-lg text-soft">{d.home.storiesSub}</p>
        {posts.length ? <div className="grid gap-x-8 gap-y-12 md:grid-cols-3">{posts.map((p, i) => <StoryCard key={p.id} p={p} lang={lang} wide={i === 0} />)}</div> : <p>{d.blog.none}</p>}
      </section>

      <section className="grid bg-tamal text-white lg:grid-cols-2">
        <div className="relative min-h-80 lg:min-h-[38rem]"><Image src="/visuals/packaging-family.webp" alt="" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" /></div>
        <div className="flex items-center px-5 py-16 sm:px-12 lg:px-16"><div className="w-full max-w-lg"><h2 className="text-[clamp(2rem,3.4vw,3rem)] text-gaur">{d.home.gift}</h2><p className="mt-3 mb-7 text-lg">{d.home.giftSub}</p><LeadForm lang={lang} source="gifting" label={d.lead.send} message /></div></div>
      </section>
    </>
  );
}
