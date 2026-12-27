"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { href, t } from "@/i18n";
export default function NotFound() {
  const lang = useParams().lang === "hi" ? "hi" : "en", d = t(lang).notFound;
  return (
    <section data-dark className="scene-tile flex min-h-[88svh] items-end rounded-none!">
      <Image src="/kunj/pravesh/photo.webp" alt="" fill priority sizes="100vw" className="framed object-cover" />
      <div className="wrap relative z-1 pt-24 pb-14 md:pb-20"><div><h1 className="t-page max-w-2xl text-gaur">{d.title}</h1><p className="mt-3 max-w-lg text-xl">{d.sub}</p><div className="mt-7 flex flex-wrap gap-3"><Link href={href(lang)} className="btn btn-gold">{d.cta}</Link><Link href={href(lang, "/shop")} className="btn btn-line">{t(lang).home.all}</Link></div></div></div>
    </section>
  );
}
