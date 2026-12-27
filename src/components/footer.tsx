import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/brand/brand";
import type { Scene } from "@/data/scenes";
import { href, t, type Lang } from "@/i18n";
import { usingSamples } from "@/lib/api";
import type { SubBrand } from "@/lib/types";

export function Footer({ lang, brands, scene }: { lang: Lang; brands: SubBrand[]; scene: Scene }) {
  const d = t(lang);
  const col = (title: string, links: [string, string][], two?: boolean) => <div><h2 className="mb-3 font-body! text-[.95rem] font-semibold text-gaur">{title}</h2><ul className={two ? "grid grid-cols-2 gap-x-8" : ""}>{links.map(([p, n]) => <li key={p}><Link className="navlink inline-block py-1.5 text-lg" href={href(lang, p)}>{n}</Link></li>)}</ul></div>;
  return (
    <footer data-dark className="relative isolate overflow-hidden bg-tamal text-white">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-1 h-[46rem] opacity-45 [mask-image:linear-gradient(#000_30%,transparent)]"><Image src={scene.wide.photo} alt="" fill sizes="100vw" className="framed object-cover" /></div>
      <div className="wrap pt-28 pb-10 md:pt-40">
        <p className="t-scene font-display text-gaur">{d.foot.bye}</p>
        <p className="mt-4 max-w-md font-display text-2xl leading-snug">{d.foot.line}</p>
        <div className="mt-16 grid gap-10 grid-cols-2 border-t border-white/20 pt-10 md:mt-24 lg:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">{col(d.foot.shop, brands.map((b) => [`/${b.slug}`, b.name]), true)}</div>
          {col(d.foot.read, [["/blog", d.nav.blog], ["/about", d.about.title], ["/studio", d.studio.title]])}
          {col(d.foot.help, [["/track", d.nav.track], ["/saved", d.nav.saved], ["/bag", d.nav.bag]])}
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-5"><Image src={lang === "hi" ? "/brand/hindi-gold.svg" : "/brand/english-gold.svg"} alt={BRAND[lang]} width={196} height={48} unoptimized className="h-11 w-auto" />{usingSamples && <p>{d.foot.sample}</p>}</div>
      </div>
    </footer>
  );
}
