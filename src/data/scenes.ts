/**
 * Every kunj is one real-looking picture, cut into near, middle and far layers with a depth map
 * (scripts/kunj/build.mjs). Staff replace the pictures in the CRM; the ones here ship with the site
 * and stand in while the API has none. `portal` is the opening the visitor walks into and `focus` the
 * point that must stay in view on narrow screens, both as fractions from the picture's top left.
 */
export type View = {
  photo: string; og: string; aspect: number; portal: [number, number]; focus: [number, number]; depth: string | null;
  layers: { near: string; mid: string; far: string; nearSmall: string; midSmall: string; farSmall: string } | null;
};
export type Scene = { glow: string; wide: View; tall?: View | null };
export type ApiScene = { version: number; glow: string; wide: View | null; tall: View | null };

export const GLOW = "#ffd9a0";
const view = (dir: string, aspect: number, portal: [number, number], focus = portal): View => ({
  photo: `${dir}/photo.webp`, og: `${dir}/og.jpg`, aspect, portal, focus, depth: `${dir}/depth.png`,
  layers: { near: `${dir}/near.webp`, mid: `${dir}/mid.webp`, far: `${dir}/far.webp`, nearSmall: `${dir}/near-s.webp`, midSmall: `${dir}/mid-s.webp`, farSmall: `${dir}/far-s.webp` },
});
export const BUILT_IN: Record<string, Scene> = {
  pravesh: { glow: GLOW, wide: view("/kunj/pravesh", 16 / 9, [0.51, 0.5]), tall: view("/kunj/pravesh--tall", 9 / 16, [0.5, 0.5]) },
  hero: { glow: GLOW, wide: view("/kunj/hero", 16 / 9, [0.66, 0.46], [0.66, 0.5]) },
};
