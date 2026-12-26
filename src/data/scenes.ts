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
type P = [number, number];
const both = (slug: string, portal: P, focus: P, tallPortal: P, tallFocus: P, glow = GLOW): Scene => ({ glow, wide: view(`/kunj/${slug}`, 16 / 9, portal, focus), tall: view(`/kunj/${slug}--tall`, 9 / 16, tallPortal, tallFocus) });
export const BUILT_IN: Record<string, Scene> = {
  pravesh: both("pravesh", [0.51, 0.5], [0.51, 0.5], [0.5, 0.5], [0.5, 0.5]),
  shringar: both("shringar", [0.5, 0.53], [0.5, 0.5], [0.5, 0.55], [0.5, 0.55]),
  "divya-darshan": both("divya-darshan", [0.5, 0.47], [0.5, 0.5], [0.56, 0.52], [0.56, 0.52], "#f6e6c4"),
  "satvik-bhog": both("satvik-bhog", [0.52, 0.53], [0.52, 0.53], [0.5, 0.6], [0.5, 0.6]),
  chitrapat: both("chitrapat", [0.5, 0.49], [0.5, 0.49], [0.5, 0.52], [0.5, 0.52]),
  granth: both("granth", [0.5, 0.52], [0.5, 0.52], [0.5, 0.55], [0.5, 0.55]),
  sugandh: both("sugandh", [0.5, 0.47], [0.5, 0.55], [0.49, 0.52], [0.49, 0.52], "#cfe0ee"),
  seva: both("seva", [0.52, 0.47], [0.5, 0.55], [0.51, 0.54], [0.51, 0.54]),
  tulsi: both("tulsi", [0.6, 0.47], [0.53, 0.52], [0.66, 0.515], [0.5, 0.55], "#f3e9d2"),
  hero: { glow: GLOW, wide: view("/kunj/hero", 16 / 9, [0.66, 0.46], [0.66, 0.5]) },
};
