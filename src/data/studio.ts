import type { Product } from "@/lib/types";
export type Kind = "mala" | "poshak" | "gift-set";
/** The three studios: the piece each one prefers to make, and a picture for when that piece is hidden. */
export const STUDIOS: { kind: Kind; key: "mala" | "poshak" | "gift"; prefer: string; photo: string }[] = [
  { kind: "mala", key: "mala", prefer: "build-your-mala", photo: "/kunj/tulsi/photo.webp" },
  { kind: "poshak", key: "poshak", prefer: "yugal-zari-poshak", photo: "/kunj/shringar/photo.webp" },
  { kind: "gift-set", key: "gift", prefer: "ashtasakhi-itra-box", photo: "/kunj/sugandh/photo.webp" },
];
export const studioPiece = (all: Product[], kind: Kind) => { const own = all.filter((p) => p.configurator === kind); return own.find((p) => p.slug === STUDIOS.find((s) => s.kind === kind)!.prefer) ?? own[0] ?? null; };
/** The six itras a gift box can hold, by the slug of the piece whose photograph stands in the box. */
export const ITRAS = [
  { id: "gulab", piece: "ruh-gulab", c: "#e0708f", en: "Gulab", hi: "गुलाब" }, { id: "khus", piece: "grishma-itra-khus", c: "#7fae3c", en: "Khus", hi: "खस" }, { id: "mitti", piece: "varsha-itra-mitti", c: "#b0683a", en: "Mitti", hi: "मिट्टी" },
  { id: "bela-mogra", piece: "vasant-itra-bela-and-mogra", c: "#ece8cf", en: "Bela mogra", hi: "बेला मोगरा" }, { id: "kesar-shamama", piece: "shishir-itra-kesar-and-shamama", c: "#a3331f", en: "Kesar shamama", hi: "केसर शमामा" }, { id: "chandan", piece: "ang-seva-itra-chandan", c: "#d9a441", en: "Chandan", hi: "चंदन" },
] as const;
