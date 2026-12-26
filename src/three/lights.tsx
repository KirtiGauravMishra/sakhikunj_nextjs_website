"use client";
import { Environment, Lightformer } from "@react-three/drei";

/** Studio reflections drawn in code: no HDR file to download. */
export function Studio({ warm = "#ffd9a0", cool = "#9fd6d3", k = 1 }: { warm?: string; cool?: string; k?: number }) {
  return (
    <Environment resolution={128} frames={1}>
      <color attach="background" args={["#0a1c1d"]} />
      <Lightformer form="rect" intensity={5 * k} color={warm} position={[4, 3, 4]} scale={[3, 5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2.6 * k} color={cool} position={[-5, 2, 2]} scale={[2, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={4 * k} color="#fff4df" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="ring" intensity={3 * k} color={warm} position={[0, 2, -6]} scale={3} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.2 * k} color="#f6c6cc" position={[0, -3, 5]} scale={[8, 1.5, 1]} target={[0, 0, 0]} />
    </Environment>
  );
}
