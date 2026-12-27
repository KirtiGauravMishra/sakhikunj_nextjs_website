/**
 * The sign at the foot of the screen that says there is more below, and what it is.
 * It is a real link, so it also works before the page's script has loaded.
 */
export type Stop = { id: string; name: string };
export function Cue({ stops, at, off, scroll, next }: { stops: Stop[]; at: number; /** The visitor has moved on. */ off?: boolean; scroll: string; next: string }) {
  const s = stops[Math.min(at, stops.length - 1)];
  return (
    <div className={`pointer-events-none sticky bottom-0 z-10 h-0 transition-[opacity,visibility] duration-300 ${off ? "invisible opacity-0" : ""}`}>
      {stops.length > 1 && (
        <ol aria-hidden className="absolute right-6 bottom-[50svh] hidden translate-y-1/2 flex-col gap-3 md:flex">
          {stops.map((x, i) => <li key={x.id} className={`w-1.5 rounded-full transition-all duration-500 ${i === at ? "h-10 bg-gaur" : "h-1.5 bg-white/60"}`} />)}
        </ol>
      )}
      <div className="absolute inset-x-0 bottom-4 flex justify-center px-4 md:bottom-6">
        <a href={`#${s.id}`} onClick={(e) => { const to = document.getElementById(s.id); if (to) { e.preventDefault(); to.scrollIntoView({ block: to.hasAttribute("data-stop") ? "center" : "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } }}
          className="pointer-events-auto flex items-center gap-3 rounded-full border-[1.5px] border-gaur bg-tamal/90 py-1.5 pr-1.5 pl-5 text-white shadow-lg">
          <span className="leading-tight"><span className="block font-semibold text-gaur">{scroll}</span><span className="block text-[.95rem]">{next} {s.name}</span></span>
          <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-gaur text-ink"><svg className="cue" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M11 3v15M4.5 11.5 11 18l6.5-6.5" /></svg></span>
        </a>
      </div>
    </div>
  );
}
