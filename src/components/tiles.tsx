import Image from "next/image";
import Link from "next/link";
import { BUILT_IN, type Scene } from "@/data/scenes";
import { href, t, type Lang } from "@/i18n";
import type { SubBrand } from "@/lib/types";
import { Poster } from "./poster";

/** The smaller kunjs, each shown as its own scene with its name on it. Swiped on phones, laid out on wide screens. */
export function SubKunjs({ kunj, lang, skip }: { kunj: SubBrand; lang: Lang; skip?: string }) {
  const list = kunj.subKunjs.filter((s) => s.slug !== skip), n = list.length;
  // The first tile takes two places when that fills the last row.
  const cols = n % 4 === 0 ? "lg:grid-cols-4" : n % 4 === 3 ? "lg:grid-cols-4 lg:[&>:first-child]:col-span-2" : n % 3 === 2 ? "lg:grid-cols-3 lg:[&>:first-child]:col-span-2" : "lg:grid-cols-3";
  return (
    <ul className={`rail lg:mx-0! lg:grid lg:overflow-visible! lg:px-0! ${cols}`}>
      {list.map((s) => (
        <li key={s.slug} className="w-[70vw] max-w-80 sm:w-80 lg:w-auto lg:max-w-none">
          <Link href={href(lang, `/${kunj.slug}/${s.slug}`)} className="scene-tile h-[25rem] lg:h-88">
            {(s.imageUrl || BUILT_IN[kunj.slug]) && <Image src={s.imageUrl || BUILT_IN[kunj.slug].wide.photo} alt="" fill sizes="(max-width: 1024px) 75vw, 640px" className="framed object-cover" />}
            <span className="absolute inset-x-0 bottom-0 z-1 p-6"><span className="block font-display text-[1.75rem] leading-tight">{s.name}</span><span className="mt-1 block text-white/85">{s.tagline}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The way out of a kunj is the way into the next one. */
export function NextKunj({ kunj, scene, lang, label }: { kunj: { slug: string; name: string; tagline?: string }; scene: Scene; lang: Lang; label?: string }) {
  const d = t(lang);
  return (
    <section data-dark>
      <Link href={href(lang, `/${kunj.slug}`)} className="scene-tile group rounded-none! h-[82svh] min-h-[34rem]">
        <Poster scene={scene} lazy />
        <span className="wrap absolute inset-x-0 bottom-0 z-1 flex flex-wrap items-end justify-between gap-6 pb-14 md:pb-20">
          <span><span className="block text-lg">{label ?? d.hero.more}</span><span className="t-page mt-1 block font-display">{kunj.name}</span>{kunj.tagline && <span className="mt-2 block font-display text-2xl text-gaur">{kunj.tagline}</span>}</span>
          <span className="btn btn-gold">{d.hero.enter}<svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:translate-x-1"><path d="M1 7h17M12.5 1.5 18 7l-5.5 5.5" /></svg></span>
        </span>
      </Link>
    </section>
  );
}
