import Image from "next/image";
import Link from "next/link";
import { Tilt } from "@/components/client";
import { Scene } from "@/components/places";
import { href, t, type Lang } from "@/i18n";
import { getScene, getSiteImage } from "@/lib/api";
import { seo } from "@/lib/seo";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, d = t(lang).studio; return seo({ lang, path: "/studio", title: d.title, description: d.desc }); }
export default async function StudioHome({ params }: Props) {
  const { lang } = await params, d = t(lang), s = d.studio;
  const cards = [["mala", s.mala, s.malaSub, "tulsi"], ["poshak", s.poshak, s.poshakSub, "shringar"], ["gift-set", s.gift, s.giftSub, "sugandh"]] as const;
  const pictures = await Promise.all(cards.map(([k]) => getSiteImage(`studio-${k}`, lang)));
  return (
    <>
      <Scene low lang={lang} trail={[[s.title, "/studio"]]} title={d.home.studio} line={d.home.studioSub} scene={await getScene("shringar")} />
      <div className="wrap sec">
      <div className="grid gap-6 md:grid-cols-3">{cards.map(([k, n, sub, l], i) => <Tilt key={k}><Link href={href(lang, `/studio/${k}`)} className="scene-tile h-[30rem] lg:h-[36rem]"><Image src={`/kunj/${l}/photo.webp`} alt="" fill sizes="(max-width:768px) 100vw, 430px" className="framed object-cover blur-[5px]" /><Image src={pictures[i].url} alt={pictures[i].alt} fill sizes="(max-width:768px) 100vw, 430px" className="object-contain px-[12%] pt-[8%] pb-32" /><span className="absolute inset-x-0 bottom-0 z-1 p-7"><h2 className="t-sec">{n}</h2><span className="mt-1 block text-lg">{sub}</span></span></Link></Tilt>)}</div>
      </div>
    </>
  );
}
