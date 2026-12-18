"use client";
/*
  Dust: 70 specks of glowing gold dust drifting up the screen, on a plain
  2D canvas layered between the 3D world and the page.

  - The cursor pushes specks out of its way (each speck within 160px gets
    a shove away from the pointer, then slows down again).
  - Scrolling makes them stream faster.
  - Specks leaving one edge come back in on the opposite edge.
  - Off when "Reduce Motion" is on.

  It's 2D canvas, not WebGL: it's cheap, and specks are just soft circles.
  Each speck is a copy of one glow picture drawn once at the start (making
  a fresh gradient for every speck, every frame, was the costly part).
  At quality level 4 (lib/quality.ts) only 30 of the 70 specks are drawn.
*/
import { useEffect, useRef } from "react";
import { motion, prefersReducedMotion } from "@/lib/motion";
import { getQuality } from "@/lib/quality";

/** One soft gold glow (64×64), drawn once and reused for every speck. */
function glowSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,226,160,1)");
  g.addColorStop(0.3, "rgba(227,199,126,0.35)");
  g.addColorStop(1, "rgba(227,199,126,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return c;
}
import styles from "./Dust.module.css";

export default function Dust() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const cv = canvas.current!;
    const x = cv.getContext("2d")!;
    let w = 0;
    let h = 0;
    let dpr = 1;
    // Sized from the canvas's own box (100lvh, so a phone's sliding toolbar doesn't change it), and only redrawn at a new size when it really changed.
    const size = () => {
      dpr = Math.min(window.devicePixelRatio, 2);
      const nw = Math.round(cv.clientWidth * dpr);
      const nh = Math.round(cv.clientHeight * dpr);
      if (nw === w && nh === h) return;
      w = cv.width = nw;
      h = cv.height = nh;
    };
    size();
    window.addEventListener("resize", size);

    // Each speck: position (0–1 of the screen), radius, velocity, rise speed, twinkle phase.
    const specks = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2,
      vx: 0,
      vy: 0,
      s: 0.1 + Math.random() * 0.35,
      ph: Math.random() * 6.28,
    }));

    const sprite = glowSprite();
    let raf = 0;
    const tick = (t: number) => {
      x.clearRect(0, 0, w, h);
      const count = getQuality() >= 4 ? 30 : specks.length;
      for (let i = 0; i < count; i++) {
        const p = specks[i];
        const X = p.x * w;
        const Y = p.y * h;
        // Push away from the pointer.
        const dx = X - motion.px * dpr;
        const dy = Y - motion.py * dpr;
        const d2 = dx * dx + dy * dy;
        const R = 160 * dpr;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 1.4;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.vx *= 0.92; // friction
        p.vy *= 0.92;
        p.x += ((p.vx + Math.sin(t / 2600 + p.ph) * 0.2) / w) * dpr;
        p.y += ((p.vy - p.s - motion.vel * 0.05) / h) * dpr;
        // Wrap around the edges.
        if (p.y < -0.03) {
          p.y = 1.03;
          p.x = Math.random();
        }
        if (p.y > 1.04) p.y = -0.02;
        if (p.x < -0.03) p.x = 1.02;
        if (p.x > 1.03) p.x = -0.02;
        // Draw a soft twinkling glow.
        const a = 0.3 + 0.3 * Math.sin(t / 900 + p.ph);
        const rad = p.r * dpr * 5;
        x.globalAlpha = a;
        x.drawImage(sprite, X - rad, Y - rad, rad * 2, rad * 2);
      }
      x.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  return <canvas ref={canvas} className={styles.dust} aria-hidden="true" />;
}
