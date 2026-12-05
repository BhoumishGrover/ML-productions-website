"use client";
/*
  CameraRig: flies the camera down the corridor as the visitor scrolls,
  and sways it gently with the pointer.

  It draws nothing on screen. useFrame() runs our function once per frame,
  just before the picture is drawn.

  Each frame:
  1. Ask flight.ts where the camera SHOULD be for the current scroll
     position (the "target").
  2. Move the camera a fraction of the way there. It never jumps, so it
     glides even when people scroll in bursts or drag a scrollbar.
  3. Offset it slightly towards the pointer, for a sense of depth (parallax).

  With "Reduce Motion" on (leftovers A5, option B) it never flies: the
  camera holds one still view per chapter (its "still" point, the middle
  by default), and when the chapter changes the whole 3D picture fades
  out, the camera moves while it's hidden, and the picture fades back in.
  No pointer sway either.

  Important React Three Fiber rule: anything that changes every frame is
  done by changing three.js objects directly (camera.position.z = ...),
  NOT with React state. React state would re-draw the component 60 times
  a second and make the site crawl. The `useRef` box below is how we keep
  a number between frames without React re-drawing anything.
*/
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { cameraTargetZ, chapterAt } from "@/lib/flight";
import { CHAPTERS } from "@/content/sections";
import { motion, prefersReducedMotion } from "@/lib/motion";

export default function CameraRig() {
  // Where the camera currently is along the corridor. null = first frame.
  const z = useRef<number | null>(null);
  // Reduce Motion only: how visible the 3D picture is during a fade (0–1).
  const shown = useRef(1);

  useFrame((state, delta) => {
    if (prefersReducedMotion()) {
      const hit = chapterAt(window.scrollY, window.innerHeight);
      const ch = hit?.chapter ?? CHAPTERS[0];
      const still = ch.z[0] + (ch.z[1] - ch.z[0]) * (ch.still ?? 0.5);
      const dt = Math.min(delta, 0.25);
      if (z.current === null) z.current = still;
      // Fade out (about a quarter second), jump while hidden, fade back in.
      if (z.current !== still) {
        shown.current = Math.max(0, shown.current - dt * 4);
        if (shown.current === 0) z.current = still;
      } else shown.current = Math.min(1, shown.current + dt * 4);
      state.gl.domElement.style.opacity = String(shown.current);
      motion.camZ = z.current;
      state.camera.position.set(0, 0, z.current);
      state.camera.lookAt(0, 0, z.current - 10);
      return;
    }

    const target = cameraTargetZ(window.scrollY, window.innerHeight);

    // First frame: start exactly at the target. Otherwise opening
    // /contact directly would fly the whole corridor in a blur.
    if (z.current === null) z.current = target;

    /*
      Frame-rate-independent easing (from the prototype).
      At 60 fps the camera covers 7% of the remaining distance each frame
      (1 - 0.93). The Math.pow(…, delta * 60) part scales that for other
      frame rates, so the glide feels the same at 30, 60 or 120 fps.
      delta is capped at 0.25s so a long pause (switching browser tabs)
      doesn't cause a sudden lurch.
    */
    const dt = Math.min(delta, 0.25);
    z.current += (target - z.current) * (1 - Math.pow(0.93, dt * 60));
    motion.camZ = z.current;

    // Pointer parallax: move the camera a little, and aim a little less, towards the pointer.
    state.camera.position.set(motion.mx * 1.2, -motion.my * 0.8, z.current);
    state.camera.lookAt(motion.mx * 0.4, -motion.my * 0.3, z.current - 10);
  });

  return null;
}
