import "server-only";
import content from "./content.json";

/** STARTER CONTENT, used only while API_URL is empty. The file is the CRM's own seed format; prices are samples. */
export type L = { en: string; hi: string };
export type Kind = "shop" | "yatra" | "granth" | "seva";
type Base = { slug: string; subBrand: string; subKunj: string; name: L; tagline: L; description: L; images: { url: string; alt: L }[]; tags: string[]; featured: boolean };
type Content = {
  kunjs: { slug: string; kind: Kind; name: L; tagline: L; story: L; accent: string; subKunjs: { slug: string; name: L; tagline: L }[] }[];
  products: (Base & { category: string; highlights: L[]; configurator: "mala" | "poshak" | "gift-set" | "bhog" | null; variants: { sku: string; name: L; price: number; mrp: number; stock: number }[] })[];
  yatras: (Base & { days: number; nights: number; places: L[]; onFoot: boolean; season: L; priceFrom: number | null; itinerary: { title: L; text: L }[]; includes: L[]; excludes: L[]; goodToKnow: L[]; departures: { date: string; seatsLeft: number | null }[] })[];
  sevas: (Base & { by: "dhan" | "tan" | "man"; place: L; options: { key: string; name: L; amount: number }[]; customAmountFrom: number | null; steps: L[]; videoPromise: boolean; need: { note: L; goal: number | null; until: string | null } | null })[];
  granths: (Base & { author: L; language: L; productSlug: string | null; chapters: { number: number; title: L; verses: { number: string; text: string; meaning: L }[] }[] })[];
};
// A sample call for help must never look like a real one.
const all = content as unknown as Content;
export const CONTENT: Content = { ...all, sevas: all.sevas.filter((s) => !s.slug.endsWith("-sample")) };
