"use client";
/*
  Backdrop: the coloured glow behind the 3D world, plus the fog.

  The background is a tiny 128×128 canvas painted with two soft colour
  glows, stretched over the whole view (it's blurry by nature, so tiny is
  fine and cheap). The colours follow the chapter you're in:
  - "gold": warm gold and violet (most chapters)
  - "warm": sunset orange (contact)
  - "card": the colours of the film selected in the coverflow

  Every frame the current colours move 4% of the way towards the target
  colours, so changes melt in over about a second. The canvas is only
  repainted while the colours are still changing. The fog takes a dark
  shade of the main colour, so distant objects fade into the right tint.
*/
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, type Fog } from "three";
import { chapterAt } from "@/lib/flight";
import { motion } from "@/lib/motion";
import { FILMS } from "@/content/films";
import { makeCanvas, canvasTexture, blob } from "./art";

const BG = "#07080b";
const TINTS = {
  gold: ["#8a6a2a", "#3a2a5a", 0.55],
  warm: ["#c9764a", "#6a2a5a", 0.6],
} as const;

const rgba = (c: Color, a: number) => `rgba(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0},${a})`;

export default function Backdrop() {
  const fog = useRef<Fog>(null);

  const state = useMemo(() => {
    const [canvas, ctx] = makeCanvas(128, 128);
    return {
      ctx,
      tex: canvasTexture(canvas),
      cur: { a: new Color(TINTS.gold[0]), b: new Color(TINTS.gold[1]), k: TINTS.gold[2] as number },
      to: { a: new Color(), b: new Color() },
    };
  }, []);

  const paint = () => {
    const { ctx, cur, tex } = state;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, 128, 128);
    blob(ctx, 92, 34, 110, rgba(cur.a, cur.k));
    blob(ctx, 22, 112, 100, rgba(cur.b, cur.k * 0.85));
    tex.needsUpdate = true;
  };

  useEffect(() => {
    paint();
    return () => state.tex.dispose();
    // paint only reads `state`, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useFrame(() => {
    const tint = chapterAt(window.scrollY, window.innerHeight)?.chapter.tint ?? "gold";
    let a: string, b: string, k: number;
    if (tint === "card") {
      [a, b] = FILMS[motion.activeFilm].colors;
      k = 0.62;
    } else {
      [a, b, k] = TINTS[tint];
    }
    const { cur, to } = state;
    to.a.set(a);
    to.b.set(b);
    const before = cur.a.getHexString() + cur.b.getHexString();
    cur.a.lerp(to.a, 0.04);
    cur.b.lerp(to.b, 0.04);
    cur.k += (k - cur.k) * 0.04;
    if (cur.a.getHexString() + cur.b.getHexString() !== before) {
      paint();
      fog.current?.color.copy(cur.a).multiplyScalar(0.12);
    }
  });

  return (
    <>
      <primitive attach="background" object={state.tex} />
      {/* Objects fade into the background between 18 and 52 units away. */}
      <fog ref={fog} attach="fog" args={[BG, 18, 52]} />
    </>
  );
}
