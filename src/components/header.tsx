"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { href, t, type Lang } from "@/i18n";
import { useReady, useStore } from "@/lib/store";
import { Search, SearchIcon } from "./search";

export type MenuKunj = { slug: string; name: string; tagline: string; photo: string };
const NAME = { en: "Sakhi Kunj", hi: "सखी कुंज" }, FILE = { en: "english", hi: "hindi" };

function BagLink({ lang }: { lang: Lang }) {
  const ready = useReady(), n = useStore((s) => s.items.reduce((a, i) => a + i.quantity, 0)), d = t(lang).nav;
  return (
    <Link href={href(lang, "/bag")} aria-label={ready && n ? `${d.bag}: ${n}` : d.bag} className="relative grid size-11 place-items-center">
      <svg width="25" height="25" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d="M4.5 8.5h16l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H7.2a1.5 1.5 0 0 1-1.5-1.3L4.5 8.5Z" /><path d="M8.7 11V6.800a3.8 3.8 0 0 1 7.6 0V11" /></svg>
      {ready && n > 0 && <span key={n} className="pop absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-gulal px-1 text-[.78rem] leading-none font-semibold text-white tabular-nums">{n}</span>}
    </Link>
  );
}

/** Clear over a scene, light over a page. globals.css picks the first look before this script runs. */
export function Header({ lang, kunjs }: { lang: Lang; kunjs: MenuKunj[] }) {
  const d = t(lang).nav, path = usePathname(), menu = useRef<HTMLDialogElement>(null), [tone, setTone] = useState<"dark" | "light">(), [alt, setAlt] = useState<string>(), [show, setShow] = useState(0), [open, setOpen] = useState(false), [find, setFind] = useState(false);
  const inner = path.replace(/^\/(en|hi)(?=\/|$)/, "") || "/";
  useEffect(() => {
    const read = () => setTone([...document.querySelectorAll("[data-dark]")].some((e) => { const b = e.getBoundingClientRect(); return b.top <= 36 && b.bottom > 36; }) ? "dark" : "light");
    read(); addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, [path]);
  useEffect(() => {
    menu.current?.close(); setFind(false);
    // A story's address differs by language, so follow the page's own hreflang link.
    const other = lang === "en" ? "hi-IN" : "en-IN", l = document.querySelector<HTMLLinkElement>(`link[rel=alternate][hreflang="${other}"]`), story = /^\/blog\/./.test(inner);
    setAlt(l && story ? new URL(l.href).pathname : href(lang === "en" ? "hi" : "en", story ? "/blog" : inner));
  }, [path, lang, inner]);
  useEffect(() => { document.documentElement.style.overflow = open || find ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [open, find]);
  const links: [string, string][] = [["/shop", d.shop], ["/studio", d.studio], ["/blog", d.blog]], more: [string, string][] = [...links, ["/saved", d.saved], ["/track", d.track], ["/about", t(lang).about.title]];
  const other = lang === "en" ? "hi" : "en", close = () => menu.current?.close();
  const Logo = ({ to }: { to: "gold" | "ink" }) => <Image src={`/brand/${FILE[lang]}-${to}.svg`} alt={NAME[lang]} width={196} height={48} unoptimized priority className={`logo-${to} h-8 w-auto sm:h-11`} />;
  const Lang = ({ long }: { long?: boolean }) => <a href={alt ?? href(other)} hrefLang={other} lang={other} className="grid min-h-11 min-w-11 place-items-center font-semibold hover:underline">{long ? d.other : <><span className="sm:hidden"><span aria-hidden>{other === "hi" ? "हिं" : "EN"}</span><span className="sr-only">{d.other}</span></span><span className="max-sm:hidden">{d.other}</span></>}</a>;
  return (
    <header className="hdr fixed inset-x-0 top-0 z-50" data-tone={tone}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:bg-gaur focus:px-4 focus:py-2 focus:text-ink">{d.skip}</a>
      <div className="wrap grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="-ml-2.5 flex items-center gap-7">
          <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={d.menu} onClick={() => { menu.current?.showModal(); setOpen(true); }} className="group flex min-h-11 min-w-11 items-center gap-3 px-2.5 font-semibold"><svg width="26" height="14" viewBox="0 0 26 14" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className="overflow-visible"><path d="M1 2h24" /><path d="M1 12h15" className="transition-transform duration-300 group-hover:translate-x-[9px]" /></svg><span className="max-md:hidden">{d.menu}</span></button>
          <button type="button" aria-haspopup="dialog" aria-label={d.search} onClick={() => setFind(true)} className="-ml-5 grid size-11 place-items-center lg:hidden"><SearchIcon /></button>
          <nav className="hidden items-center gap-7 lg:flex">{links.map(([p, n]) => <Link key={p} href={href(lang, p)} aria-current={inner.startsWith(p) ? "page" : undefined} className="navlink py-2">{n}</Link>)}</nav>
        </div>
        <Link href={href(lang)} className="block"><Logo to="gold" /><Logo to="ink" /></Link>
        <div className="-mr-2 flex items-center justify-end sm:gap-1">
          <Lang />
          <button type="button" aria-haspopup="dialog" aria-label={d.search} onClick={() => setFind(true)} className="hidden size-11 place-items-center lg:grid"><SearchIcon /></button>
          <Link href={href(lang, "/saved")} aria-label={d.saved} className="hidden size-11 place-items-center sm:grid"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M12 20s-7.5-4.6-7.5-10.200A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.800C19.5 15.4 12 20 12 20Z" /></svg></Link>
          <BagLink lang={lang} />
        </div>
      </div>

      <Search lang={lang} kunjs={kunjs} open={find} onClose={() => setFind(false)} />
      <dialog ref={menu} onClose={() => setOpen(false)} aria-label={d.menu} className="menu m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-tamal text-white backdrop:bg-black/60">
        <div aria-hidden className="absolute inset-0 hidden lg:left-[46%] lg:block">
          {open && kunjs.map((k, i) => <Image key={k.slug} src={k.photo} alt="" fill sizes="54vw" className={`framed object-cover transition-[opacity,scale] duration-900 ease-kunj ${i === show ? "opacity-100" : "scale-106 opacity-0"}`} />)}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--sk-tamal),transparent_38%),linear-gradient(0deg,rgb(6_22_23/.85),transparent_36%)]" />
          <p className="absolute right-10 bottom-9 max-w-md text-right t-tag text-gaur [text-shadow:0_2px_18px_#000a]">{kunjs[show]?.tagline}</p>
        </div>
        <div className="wrap relative flex min-h-dvh flex-col">
          <div className="flex h-[4.5rem] shrink-0 items-center justify-between"><button type="button" onClick={close} aria-label={d.close} className="-ml-2.5 flex min-h-11 items-center gap-3 px-2.5 font-semibold"><svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M3 3l16 16M19 3L3 19" /></svg><span className="max-md:hidden">{d.close}</span></button><Lang long /></div>
          <nav aria-label={t(lang).foot.shop} className="my-auto py-6"><ul>{kunjs.map((k, i) => (
            <li key={k.slug} className="menu-row" style={{ animationDelay: `${80 + i * 45}ms` }}>
              <Link href={href(lang, `/${k.slug}`)} onClick={close} onPointerEnter={() => setShow(i)} onFocus={() => setShow(i)} className="group flex items-center gap-4 py-1.5 lg:py-1">
                <span className="arch relative block h-14 w-11.5 shrink-0 lg:hidden">{open && <Image src={k.photo} alt="" fill sizes="96px" className="framed object-cover" />}</span>
                <span className={`font-title text-[1.6rem] leading-[1.35] transition-[color,translate] duration-300 lg:text-[clamp(2rem,5.6vh,3.5rem)] lg:group-hover:translate-x-3 ${i === show ? "lg:text-gaur" : ""}`}>{k.name}</span>
              </Link>
            </li>))}</ul></nav>
          <ul className="grid shrink-0 grid-cols-2 gap-x-8 gap-y-1 border-t border-white/20 py-6 text-lg sm:flex sm:flex-wrap lg:w-[44%]">{more.map(([p, n]) => <li key={p}><Link href={href(lang, p)} onClick={close} className="inline-block py-1.5 hover:text-gaur">{n}</Link></li>)}</ul>
        </div>
      </dialog>
    </header>
  );
}
