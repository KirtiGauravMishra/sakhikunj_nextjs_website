import Image from "next/image";
import Link from "next/link";
import { href, t, type Lang } from "@/i18n";
import { getProducts } from "@/lib/api";
import { STUDIOS, studioPiece } from "@/data/studio";

/** The three studios, each shown by the photograph of the piece it makes. */
export async function StudioDoors({ lang }: { lang: Lang }) {
  const s = t(lang).studio, all = await getProducts(lang);
  return (
    <ul className="rail md:mx-0! md:grid md:grid-cols-3 md:gap-7! md:overflow-visible! md:px-0!">{STUDIOS.map((k) => { const im = studioPiece(all, k.kind)?.images[0]; return (
      <li key={k.kind} className="w-[72vw] max-w-80 md:w-auto md:max-w-none"><Link href={href(lang, `/studio/${k.kind}`)} className="group block">
        <span className="arch relative block aspect-[4/5] bg-[#efe9dc]"><Image src={im?.url ?? k.photo} alt={im?.alt ?? ""} fill sizes="(max-width: 768px) 90vw, 430px" className="object-cover transition-[scale] duration-900 ease-kunj group-hover:scale-106" /></span>
        <h3 className="mt-4 text-[1.75rem] leading-tight!">{s[k.key]}</h3><p className="mt-0.5 text-lg text-soft">{s[`${k.key}Sub`]}</p>
      </Link></li>); })}</ul>
  );
}
