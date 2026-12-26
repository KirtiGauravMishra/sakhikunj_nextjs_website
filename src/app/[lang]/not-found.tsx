"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { href, t } from "@/i18n";
export default function NotFound() {
  const lang = useParams().lang === "hi" ? "hi" : "en", d = t(lang).notFound;
  return <div className="flex min-h-[80svh] items-center bg-tamal text-white"><div className="wrap pt-20"><h1 className="max-w-2xl text-[clamp(2.6rem,6vw,5rem)] text-gaur">{d.title}</h1><p className="mt-4 text-xl">{d.sub}</p><Link href={href(lang)} className="btn btn-gold mt-8">{d.cta}</Link></div></div>;
}
