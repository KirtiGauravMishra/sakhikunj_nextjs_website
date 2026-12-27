import { getImageProps } from "next/image";
import type { Scene } from "@/data/scenes";

/** The plain picture of a kunj: the tall one on upright screens, the wide one otherwise. */
export function Poster({ scene, lazy }: { scene: Scene; lazy?: boolean }) {
  const make = (src: string) => getImageProps({ src, alt: "", fill: true, sizes: "100vw", priority: !lazy, quality: 75 }).props;
  const wide = make(scene.wide.photo), tall = scene.tall && make(scene.tall.photo);
  return <picture>{tall && <source media="(max-aspect-ratio: 1/1)" srcSet={tall.srcSet} sizes="100vw" />}<img {...wide} alt="" fetchPriority={lazy ? "auto" : "high"} className="framed object-cover" style={{ ...wide.style, objectPosition: `${scene.wide.focus[0] * 100}% ${scene.wide.focus[1] * 100}%` }} /></picture>;
}
