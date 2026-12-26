import { Track } from "@/components/order";
import { t, type Lang } from "@/i18n";

import { seo } from "@/lib/seo";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, d = t(lang); return seo({ lang, path: "/track", title: d.track.title, description: d.track.desc, noindex: true }); }
export default async function Page({ params }: Props) { const { lang } = await params; return <Track lang={lang} />; }
