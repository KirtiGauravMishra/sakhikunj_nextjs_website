import { en } from "./en";
import { hi } from "./hi";

export const LANGS = ["en", "hi"] as const;
export type Lang = (typeof LANGS)[number];
export type Dict = typeof en;
const dicts: Record<Lang, Dict> = { en, hi };

export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v);
export const t = (lang: Lang) => dicts[lang];

/** English lives at the root (/itra), Hindi under /hi (/hi/itra). */
export function href(lang: Lang, path = "/") {
  if (lang === "en") return path;
  return path === "/" ? "/hi" : `/hi${path}`;
}
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
