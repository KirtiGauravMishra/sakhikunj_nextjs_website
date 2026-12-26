import Image from "next/image";
import { t, type Lang } from "@/i18n";
import { getSiteImage } from "@/lib/api";
import { seo } from "@/lib/seo";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, d = t(lang).about; return seo({ lang, path: "/about", title: d.title, description: d.desc, image: (await getSiteImage("eight-petals-grove", lang)).url }); }
export default async function About({ params }: Props) {
  const { lang } = await params, d = t(lang).about, top = await getSiteImage("eight-petals-grove", lang);
  return <><div className="relative h-[62svh] bg-tamal"><Image src={top.url} alt={top.alt} fill priority sizes="100vw" className="object-cover" /></div><div className="wrap grid gap-8 py-20 lg:grid-cols-[1fr_1.3fr]"><h1 className="text-[clamp(2.4rem,5vw,4.2rem)]">{d.title}</h1><div className="max-w-prose space-y-5 text-xl">{d.p.map((x) => <p key={x}>{x}</p>)}</div></div></>;
}
