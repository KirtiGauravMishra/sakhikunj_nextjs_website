import Image from "next/image";
import Link from "next/link";
import { line } from "@/brand/brand";
import { Tilt } from "@/components/client";
import { href, t, type Lang } from "@/i18n";
import { seo } from "@/lib/seo";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, d = t(lang).studio; return seo({ lang, path: "/studio", title: d.title, description: d.desc }); }
export default async function StudioHome({ params }: Props) {
  const { lang } = await params, d = t(lang), s = d.studio;
  const cards = [["mala", s.mala, s.malaSub, "tulsi", "tulsi-kanthi-mala"], ["poshak", s.poshak, s.poshakSub, "shringar", "gulal-zari-poshak"], ["gift-set", s.gift, s.giftSub, "sugandh", "ashtagandh-gift-set"]] as const;
  return (
    <div className="wrap pt-32 pb-28">
      <h1 className="max-w-3xl text-[clamp(2.6rem,6vw,4.8rem)]">{d.home.studio}</h1><p className="mt-4 mb-12 max-w-xl text-xl text-soft">{d.home.studioSub}</p>
      <div className="grid gap-6 md:grid-cols-3">{cards.map(([k, n, sub, l, img]) => <Tilt key={k}><Link href={href(lang, `/studio/${k}`)} className="block overflow-hidden rounded-lg text-white" style={{ background: `radial-gradient(80% 56% at 50% 42%, color-mix(in srgb, ${line(l).main} 52%, ${line(l).deep}), ${line(l).deep})` }}><div className="relative aspect-[4/5]"><Image src={`/renders/${img}.webp`} alt="" fill sizes="(max-width:768px) 100vw, 400px" className="lift object-contain p-[10%]" /></div><div className="px-7 pb-8"><h2 className="text-3xl">{n}</h2><p className="mt-1 text-lg">{sub}</p></div></Link></Tilt>)}</div>
    </div>
  );
}
