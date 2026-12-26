import tokens from "@design/tokens.json";

export const color = tokens.color;
export type LineKey = keyof typeof tokens.line;
export const line = (slug: string) => tokens.line[slug as LineKey] ?? tokens.line.next;
/** Petal order of the logo: north first, then clockwise. */
export const PETALS = (Object.keys(tokens.line) as LineKey[]).sort((a, b) => tokens.line[a].petal - tokens.line[b].petal);

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sakhikunj.com").replace(/\/$/, "");
export const SITE_LIVE = process.env.SITE_LIVE === "1";
export const BRAND = { en: "Sakhi Kunj", hi: "सखी कुंज" } as const;

/** Tokens as CSS variables. globals.css maps them to Tailwind utilities. */
export const cssVars = Object.fromEntries([
  ...Object.entries(tokens.color).map(([k, v]) => [`--sk-${k}`, v]),
  ...(["sm", "md", "lg"] as const).map((k) => [`--sk-r-${k}`, `${tokens.radius[k]}px`]),
  ["--sk-ease", tokens.motion.ease],
]) as Record<string, string>;
