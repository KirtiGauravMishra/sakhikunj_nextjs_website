/**
 * Every kunj is one real-looking picture, cut into near, middle and far layers with a depth map
 * (scripts/kunj/build.mjs writes them to public/kunj/<slug>/). Add a line here when a new one arrives.
 * `portal` is the opening the visitor walks into and `focus` the point that must stay in view on
 * narrow screens, both as fractions from the picture's top left.
 */
export type Scene = { dir: string; aspect: number; portal: [number, number]; focus: [number, number]; glow: string };
export const SCENES: Record<string, Scene> = {
  pravesh: { dir: "/kunj/hero", aspect: 16 / 9, portal: [0.66, 0.46], focus: [0.66, 0.5], glow: "#ffd9a0" },
};
/** The first of these that has its own picture, else the entrance. */
export const sceneOf = (...slugs: string[]): Scene => SCENES[slugs.find((s) => SCENES[s]) ?? "pravesh"];
