import { Saved } from "@/components/order";
import { t, type Lang } from "@/i18n";
import { getProducts } from "@/lib/api";
import { seo } from "@/lib/seo";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) { const { lang } = await params, d = t(lang); return seo({ lang, path: "/saved", title: d.saved.title, description: d.saved.title, noindex: true }); }
export default async function Page({ params }: Props) { const { lang } = await params; return <Saved lang={lang} products={await getProducts(lang)} />; }
