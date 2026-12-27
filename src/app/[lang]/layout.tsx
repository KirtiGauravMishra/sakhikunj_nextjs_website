import type { Metadata, Viewport } from "next";
import { Mukta, Rozha_One } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BRAND, color, cssVars, SITE_URL } from "@/brand/brand";
import { Ld } from "@/components/bits";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { isLang, LANGS } from "@/i18n";
import { getScene, getSubBrands } from "@/lib/api";
import { orgLd } from "@/lib/seo";
import "../globals.css";

const rozha = Rozha_One({ weight: "400", subsets: ["latin", "devanagari"], variable: "--font-rozha", display: "swap" });
const mukta = Mukta({ weight: ["400", "600"], subsets: ["latin", "devanagari"], variable: "--font-mukta", display: "swap" });

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: color.tamal };
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params, name = BRAND[isLang(lang) ? lang : "en"];
  return { metadataBase: new URL(SITE_URL), title: { template: `%s | ${name}`, default: name }, applicationName: name };
}

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const brands = await getSubBrands(lang), [gate, ...scenes] = await Promise.all(["pravesh", ...brands.map((b) => b.slug)].map((k) => getScene(k)));
  return (
    <html lang={lang} className={`${rozha.variable} ${mukta.variable}`} style={cssVars}>
      <body>
        <Header lang={lang} kunjs={brands.map(({ slug, name, tagline }, i) => ({ slug, name, tagline, photo: scenes[i].wide.photo }))} />
        <main id="main">{children}</main>
        <Footer lang={lang} brands={brands} scene={gate} />
        <Ld data={orgLd(lang)} />
      </body>
    </html>
  );
}
