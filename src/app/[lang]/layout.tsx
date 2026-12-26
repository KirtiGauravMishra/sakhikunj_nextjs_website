import type { Metadata, Viewport } from "next";
import { Mukta, Rozha_One } from "next/font/google";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BRAND, color, cssVars, SITE_URL } from "@/brand/brand";
import { Ld } from "@/components/bits";
import { Header } from "@/components/client";
import { href, isLang, LANGS, t } from "@/i18n";
import { getSubBrands, usingSamples } from "@/lib/api";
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
  const d = t(lang), brands = await getSubBrands(lang);
  const col = (title: string, links: [string, string][]) => <div><h2 className="mb-3 text-xl text-gaur">{title}</h2><ul>{links.map(([p, n]) => <li key={p}><Link className="inline-block py-1.5 hover:underline" href={href(lang, p)}>{n}</Link></li>)}</ul></div>;
  return (
    <html lang={lang} className={`${rozha.variable} ${mukta.variable}`} style={cssVars}>
      <body>
        <Header lang={lang} brands={brands.map(({ slug, name }) => ({ slug, name }))} />
        <main id="main">{children}</main>
        <footer className="bg-tamal text-white">
          <div className="wrap grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div><Image src={lang === "hi" ? "/brand/hindi-gold.svg" : "/brand/english-gold.svg"} alt={BRAND[lang]} width={245} height={60} unoptimized className="h-15 w-auto" /><p className="mt-4 max-w-64">{d.foot.line}</p></div>
            {col(d.foot.shop, brands.map((b) => [`/${b.slug}`, b.name]))}
            {col(d.foot.read, [["/blog", d.nav.blog], ["/about", d.about.title], ["/studio", d.studio.title]])}
            {col(d.foot.help, [["/track", d.nav.track], ["/saved", d.nav.saved], ["/bag", d.nav.bag]])}
          </div>
          {usingSamples && <p className="wrap border-t border-white/20 py-5">{d.foot.sample}</p>}
        </footer>
        <Ld data={orgLd(lang)} />
      </body>
    </html>
  );
}
