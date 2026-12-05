"use client";
/*
  SmoothScroll: wraps the whole site in Lenis smooth scrolling and keeps
  GSAP in step with it.

  "use client" means this component runs in the browser. It has to, because
  it listens to scrolling, which only happens in the browser.

  How the pieces fit together:
  - Lenis takes over the mouse wheel and touch scrolling and glides the page
    to the target position instead of jumping there.
  - GSAP's ScrollTrigger needs to know the page moved on every frame of
    that glide, or scroll animations would lag behind.
  - So we run both on ONE clock: GSAP's "ticker" (its per-frame loop) tells
    Lenis to move a step, and every Lenis move tells ScrollTrigger to update.
*/
import { useEffect, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { motion, prefersReducedMotion, trackPointer } from "@/lib/motion";

trackPointer(); // start following the pointer as soon as this file loads in the browser

export default function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    // root: Lenis controls the main page scroll (not a scrolling box inside it).
    // autoRaf: false: Lenis doesn't run its own frame loop, because GSAP's
    // ticker drives it (see GsapSync below).
    // With "Reduce Motion" on, the mouse wheel scrolls normally, without the gliding.
    <ReactLenis root options={{ autoRaf: false, smoothWheel: !prefersReducedMotion() }}>
      <GsapSync />
      {children}
    </ReactLenis>
  );
}

/*
  GsapSync draws nothing on screen. It only connects Lenis to GSAP.

  It's a separate small component because ReactLenis creates its Lenis
  instance a moment after the page first appears. useLenis() returns
  undefined at first, then the real instance, and React re-runs the
  effect below when that happens.
*/
function GsapSync() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return; // Lenis isn't ready yet, so wait for the re-run.

    // Every time Lenis moves the page, tell ScrollTrigger to re-check
    // positions, and record the scroll speed for the 3D ring
    // (see lib/motion.ts).
    const stopListening = lenis.on("scroll", (l) => {
      ScrollTrigger.update();
      motion.vel = l.velocity;
    });

    // On every GSAP frame, move Lenis one step. GSAP counts time in
    // seconds and Lenis expects milliseconds, hence the * 1000.
    // The speed also fades out a little each frame, so it settles back to 0.
    const step = (time: number) => {
      lenis.raf(time * 1000);
      motion.vel *= 0.9;
    };
    gsap.ticker.add(step);

    // GSAP normally "smooths over" slow frames by pretending less time
    // passed. Turned off, so the scroll position never drifts from
    // where Lenis says it is.
    gsap.ticker.lagSmoothing(0);

    // Clean-up: runs if this component leaves the page or Lenis is recreated.
    return () => {
      stopListening();
      gsap.ticker.remove(step);
      gsap.ticker.lagSmoothing(500, 33); // restore GSAP's default
    };
  }, [lenis]);

  return null;
}
