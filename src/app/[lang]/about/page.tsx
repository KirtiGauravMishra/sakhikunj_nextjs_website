import Image from "next/image";
import { t, type Lang } from "@/i18n";
import { getSiteImage } from "@/lib/api";
import { seo } from "@/lib/seo";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, d = t(lang).about; return seo({ lang, path: "/about", title: d.title, description: d.desc, image: (await getSiteImage("eight-petals-grove", lang)).url }); }
export default async function About({ params }: Props) {
  const { lang } = await params, d = t(lang).about, top = await getSiteImage("eight-petals-grove", lang);
  return <><section data-dark data-hero className="relative flex min-h-[88svh] items-end overflow-hidden bg-tamal text-white"><Image src={top.url} alt={top.alt} fill priority sizes="100vw" className="framed object-cover" /><div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(6_22_23/.9),transparent_60%)]" /><h1 className="t-scene wrap relative pb-14 md:pb-20">{d.title}</h1></section><div className="wrap sec grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20"><p className="t-sec font-display text-gulal-deep">{d.desc}</p><div className="max-w-prose space-y-5 text-xl">{d.p.map((x) => <p key={x}>{x}</p>)}</div></div></>;
}
