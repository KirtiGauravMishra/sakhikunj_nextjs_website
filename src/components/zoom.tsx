"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { t, type Lang } from "@/i18n";

/** The photographs of a piece. A touch opens the large picture; on a computer the photo comes closer under the pointer. */
export function Gallery({ images, name, lang }: { images: { url: string; alt: string }[]; name: string; lang: Lang }) {
  const box = useRef<HTMLDialogElement>(null), rail = useRef<HTMLUListElement>(null), [at, setAt] = useState(0), [near, setNear] = useState(false), d = t(lang);
  const im = images[at] ?? images[0];
  return (
    <>
      <ul ref={rail} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]">
        {images.map((x, i) => (
          <li key={x.url} className="relative h-full w-full shrink-0 snap-center overflow-hidden">
            <button type="button" aria-haspopup="dialog" aria-label={`${d.product.zoom}: ${x.alt || name}`} onClick={() => { setAt(i); setNear(false); box.current?.showModal(); }}
              onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const b = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--x", `${((e.clientX - b.left) / b.width) * 100}%`); e.currentTarget.style.setProperty("--y", `${((e.clientY - b.top) / b.height) * 100}%`); }}
              className="group absolute inset-0 block w-full cursor-zoom-in">
              <Image src={x.url} alt={x.alt || name} fill sizes="(max-width: 1024px) 100vw, 55vw" priority={!i} className="origin-[var(--x,50%)_var(--y,50%)] object-cover transition-[scale] duration-700 ease-kunj [@media(hover:hover)]:group-hover:scale-160" />
            </button>
          </li>
        ))}
      </ul>
      {images.length > 1 && <p className="absolute inset-x-0 bottom-11 flex justify-center gap-1 lg:bottom-6">{images.map((x, i) => <button key={x.url} type="button" aria-label={`${i + 1} / ${images.length}`} onClick={() => rail.current?.scrollTo({ left: i * rail.current.clientWidth, behavior: "smooth" })} className="grid size-7 place-items-center"><span className={`h-1.5 rounded-full transition-all duration-300 ${i === at ? "w-6 bg-ink" : "w-1.5 bg-ink/40"}`} /></button>)}</p>}
      <dialog ref={box} aria-label={name} className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#efe9dc]" onClose={() => setNear(false)}>
        {im && <div className="h-full overflow-auto overscroll-contain"><div className={`relative ${near ? "size-[max(200vw,200dvh)]" : "size-full"}`}><Image src={im.url} alt={im.alt || name} fill sizes={near ? "200vw" : "100vw"} loading="lazy" className="object-contain" onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, pane = e.currentTarget.parentElement!.parentElement!; setNear(!near); if (!near) requestAnimationFrame(() => requestAnimationFrame(() => pane.scrollTo(x * pane.scrollWidth - innerWidth / 2, y * pane.scrollHeight - innerHeight / 2))); }} /></div></div>}
        <button type="button" autoFocus aria-label={d.nav.close} onClick={() => box.current?.close()} className="disc fixed top-4 right-4"><svg width="18" height="18" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3l16 16M19 3L3 19" /></svg></button>
      </dialog>
    </>
  );
}
