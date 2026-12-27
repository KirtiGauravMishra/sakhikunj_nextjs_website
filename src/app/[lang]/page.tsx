import Image from "next/image";
import Link from "next/link";
import { Head, inTurn, Shelf, StoryCard } from "@/components/bits";
import { LeadForm } from "@/components/client";
import { Grove } from "@/components/grove";
import { Poster } from "@/components/poster";
import { StudioDoors } from "@/components/doors";
import { EntryRail } from "@/components/tiles";
import { href, inr, t, type Lang } from "@/i18n";
import { getPosts, getProducts, getScene, getSevas, getSiteImage, getSubBrands, getYatras } from "@/lib/api";
import { productPath } from "@/lib/paths";
import { seo } from "@/lib/seo";
export const revalidate = 3600;

type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, m = t(lang).meta; return seo({ lang, path: "/", title: m.title, description: m.description, absolute: true }); }

export default async function Home({ params }: Props) {
  const { lang } = await params, d = t(lang);
  const [brands, featured, posts, allYatras, allSevas] = await Promise.all([getSubBrands(lang), getProducts(lang, { featured: true }), getPosts(lang, 3), getYatras(lang), getSevas(lang)]);
  const gift = await getSiteImage("packaging-family", lang);
  const scenes = await Promise.all(["pravesh", ...brands.map((b) => b.slug)].map((s) => getScene(s)));
  const first = <T extends { featured: boolean; images: unknown[] }>(l: T[]) => [...l].sort((a, b) => Number(b.featured && !!b.images.length) - Number(a.featured && !!a.images.length)).slice(0, 3), yatras = first(allYatras), sevas = first(allSevas);
  const sugandh = brands.find((b) => b.slug === "sugandh"), itra = featured.filter((p) => p.subBrand.slug === "sugandh" && p.images.length && !p.configurator).slice(0, 6);
  // One featured piece from each kunj in turn, so no single kunj fills the row.
  const picks = inTurn(brands.filter((b) => b !== sugandh || itra.length < 3).map((b) => featured.filter((p) => p.subBrand.slug === b.slug))).slice(0, 8);
  return (
    <>
      <Grove scenes={scenes} stops={[...brands.map((b, i) => ({ id: b.slug, name: b.name, photo: scenes[i + 1].wide.photo })), { id: "picks", name: d.home.picks }]} cue={d.cue}>
        <section data-stop className="walk">
          <div className="words veil"><div className="wrap"><div className="max-w-2xl">
            <h1 className="t-scene text-gaur">{d.hero.h1}</h1>
            <p className="t-tag mt-2 text-[clamp(1.35rem,2.2vw,2rem)]!">{d.hero.line}</p>
            <p className="mt-3 max-w-md text-lg">{d.hero.sub}</p>
            <div className="mt-7 flex flex-wrap gap-3"><a href={`#${brands[0]?.slug}`} className="btn btn-gold">{d.hero.cta}</a><Link href={href(lang, "/shop")} className="btn btn-line">{d.hero.shop}</Link></div>
          </div></div></div>
        </section>
        {brands.map((b) => (
          <section key={b.slug} id={b.slug} data-stop className="walk">
            <div className="words veil"><div className="wrap"><div className="max-w-xl">
              <h2 className="t-kunj">{b.name}</h2>
              <p className="t-tag mt-1 text-gaur">{b.tagline}</p>
              <p className="mt-2 max-w-md text-lg">{b.story}</p>
              <Link href={href(lang, `/${b.slug}`)} className="btn btn-gold mt-5">{d.hero.enter}<span className="sr-only">: {b.name}</span></Link>
            </div></div></div>
          </section>
        ))}
      </Grove>

      <section id="picks" className="wrap sec">
        <Head title={d.home.picks} link={[href(lang, "/shop"), d.home.all]} />
        <Shelf items={picks} lang={lang} />
      </section>

      {itra.length > 2 && sugandh && <section data-dark className="relative isolate overflow-hidden bg-tamal text-white">
        <div aria-hidden className="absolute inset-0 -z-1"><Poster scene={scenes[brands.indexOf(sugandh) + 1]} lazy /><div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(6_22_23/.9),rgb(6_22_23/.55)_45%,rgb(6_22_23/.25))]" /></div>
        <div className="wrap pt-44 pb-16 md:pt-60 md:pb-24">
          <h2 className="t-page">{sugandh.tagline.replace(/[.।]$/, "")}</h2><p className="mt-2 mb-9 max-w-md text-lg">{sugandh.story}</p>
          <ul className="rail lg:mx-0! lg:grid lg:grid-cols-6 lg:gap-5! lg:overflow-visible! lg:px-0!">{itra.map((p) => <li key={p.slug} className="w-[42vw] max-w-52 lg:w-auto lg:max-w-none"><Link href={href(lang, productPath(p))} className="group block"><span className="arch relative block aspect-[4/5.4] bg-[#efe9dc]"><Image src={p.images[0].url} alt={p.images[0].alt || p.name} fill sizes="(max-width: 1024px) 60vw, 300px" className="object-cover transition-[scale] duration-900 ease-kunj group-hover:scale-106" /></span><span className="t-name mt-3 block">{p.name}</span><span className="tabular-nums">{inr(p.price)}</span></Link></li>)}</ul>
        </div>
      </section>}

      {yatras.length > 0 && <section className="wrap sec"><Head title={d.home.yatra} sub={d.home.yatraSub} link={[href(lang, "/divya-darshan"), d.home.yatraAll]} /><EntryRail items={yatras} lang={lang} /></section>}
      {sevas.length > 0 && <section className="bg-kamal/40"><div className="wrap sec"><Head title={d.home.seva} sub={d.home.sevaSub} link={[href(lang, "/seva"), d.home.sevaAll]} /><EntryRail items={sevas} lang={lang} /></div></section>}

      <section className="wrap sec">
        <Head title={d.home.studio} sub={d.home.studioSub} link={[href(lang, "/studio"), d.studio.open]} />
        <StudioDoors lang={lang} />
      </section>

      <section className="wrap pb-[clamp(3.5rem,7.5vw,7rem)]">
        <Head title={d.home.stories} sub={d.home.storiesSub} link={[href(lang, "/blog"), d.blog.all]} />
        {posts.length ? <div className="grid gap-x-8 gap-y-12 md:grid-cols-3">{posts.map((p, i) => <StoryCard key={p.id} p={p} lang={lang} wide={i === 0} />)}</div> : <p>{d.blog.none}</p>}
      </section>

      <section className="grid bg-tamal text-white lg:grid-cols-2">
        <div className="relative min-h-80 lg:min-h-[38rem]"><Image src={gift.url} alt={gift.alt} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" /></div>
        <div className="flex items-center px-5 py-16 sm:px-12 lg:px-16"><div className="w-full max-w-lg"><h2 className="t-sec text-gaur">{d.home.gift}</h2><p className="mt-3 mb-7 text-lg">{d.home.giftSub}</p><LeadForm lang={lang} source="gifting" label={d.lead.send} message /></div></div>
      </section>
    </>
  );
}
