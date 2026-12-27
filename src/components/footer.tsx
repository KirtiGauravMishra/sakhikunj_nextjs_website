import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/brand/brand";
import type { Scene } from "@/data/scenes";
import { href, t, type Lang } from "@/i18n";
import { usingSamples } from "@/lib/api";
import type { SubBrand } from "@/lib/types";

export function Footer({ lang, brands, scene }: { lang: Lang; brands: SubBrand[]; scene: Scene }) {
  const d = t(lang);
  const col = (title: string, links: [string, string][], two?: boolean) => <div><h2 className="mb-2 font-body! text-[.95rem] font-semibold text-gaur">{title}</h2><ul className={two ? "grid grid-cols-2 gap-x-6" : ""}>{links.map(([p, n]) => <li key={p}><Link className="navlink inline-block py-1.5 text-[1.05rem]" href={href(lang, p)}>{n}</Link></li>)}</ul></div>;
  return (
    <footer data-dark className="relative isolate overflow-hidden bg-tamal text-white">
      <div aria-hidden className="absolute inset-0 -z-1 opacity-30 [mask-image:linear-gradient(#000,transparent_85%)]"><Image src={scene.wide.photo} alt="" fill sizes="100vw" className="framed object-cover" /></div>
      <div className="wrap grid gap-x-16 gap-y-10 pt-14 pb-9 md:pt-20 lg:grid-cols-[1fr_1.7fr]">
        <div><p className="font-display text-[clamp(2.75rem,5vw,4.5rem)] leading-[1.25] text-gaur">{d.foot.bye}</p><p className="mt-1 max-w-sm text-lg">{d.foot.line}</p></div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-[1.7fr_1fr_1fr] sm:gap-x-10">
          <div className="max-sm:col-span-2">{col(d.foot.shop, brands.map((b) => [`/${b.slug}`, b.name]), true)}</div>
          {col(d.foot.read, [["/blog", d.nav.blog], ["/about", d.about.title], ["/studio", d.studio.title]])}
          {col(d.foot.help, [["/track", d.nav.track], ["/saved", d.nav.saved], ["/bag", d.nav.bag]])}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-5 border-t border-white/18 pt-7 lg:col-span-2"><Image src={lang === "hi" ? "/brand/hindi-gold.svg" : "/brand/english-gold.svg"} alt={BRAND[lang]} width={196} height={48} unoptimized className="h-10 w-auto" />{usingSamples && <p>{d.foot.sample}</p>}</div>
      </div>
    </footer>
  );
}
