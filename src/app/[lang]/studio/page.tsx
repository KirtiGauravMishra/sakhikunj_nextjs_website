import { StudioDoors } from "@/components/doors";
import { Scene } from "@/components/places";
import { t, type Lang } from "@/i18n";
import { getScene } from "@/lib/api";
import { seo } from "@/lib/seo";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, d = t(lang).studio; return seo({ lang, path: "/studio", title: d.title, description: d.desc }); }
export default async function StudioHome({ params }: Props) {
  const { lang } = await params, d = t(lang), s = d.studio;
  return (
    <>
      <Scene low lang={lang} trail={[[s.title, "/studio"]]} title={d.home.studio} line={d.home.studioSub} scene={await getScene("shringar")} />
      <div className="wrap sec">
        <StudioDoors lang={lang} />
      </div>
    </>
  );
}
