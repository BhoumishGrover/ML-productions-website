"use client";
/*
  World: the persistent 3D canvas behind the whole site.

  <Canvas> (from React Three Fiber) does three jobs:
  1. Creates one <canvas> element: the rectangle the graphics chip paints into.
  2. Sets up three.js inside it: a scene, a camera and a renderer.
  3. Redraws the picture every frame.

  Everything placed inside <Canvas> is a 3D object, written like HTML.
  It's mounted once in layout.tsx, so it survives every change of address.

  The objects along the corridor, in flight order:
    Reel (hero) → Slate (services) → Forms + Posters (about) →
    Ring (productions) → Sun (contact)
*/
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Canvas, useThree } from "@react-three/fiber";
import { motion } from "@/lib/motion";
import CameraRig from "./CameraRig";
import Environment from "./Environment";
import Backdrop from "./Backdrop";
import Reel from "./Reel";
import Slate from "./Slate";
import Forms from "./Forms";
import Posters from "./Posters";
import Ring from "./Ring";
import Sun from "./Sun";
import Warmup from "./Warmup";
import ui from "@/styles/ui.module.css";
import styles from "./World.module.css";

export default function World() {
  // The poster title label. It's HTML, not 3D, so it lives outside the canvas.
  const tip = useRef<HTMLDivElement>(null);

  return (
    <>
      <div className={styles.world} aria-hidden="true">
        <Canvas
          /* Camera settings copied from prototype 07 (fov 48 = a fairly narrow, lens-like view). */
          camera={{ fov: 48, near: 0.1, far: 220, position: [0, 0, 10] }}
          /* Pixel density capped at 1.6, like the prototype. The performance system will lower it on weak devices. */
          dpr={[1, 1.6]}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.toneMappingExposure = 1.05; // a touch brighter than default, as in the prototype
          }}
          /* "demand": draw only when asked. RenderDriver asks every frame, except while hidden. */
          frameloop="demand"
        >
          <RenderDriver />
          <Environment />
          <Backdrop />
          <CameraRig />
          <Reel />
          <Slate />
          <Forms />
          <Posters tip={tip} />
          <Ring />
          <Sun />
          {/* Prepares every object on the graphics chip during the countdown, so nothing stutters later. */}
          <Warmup />
        </Canvas>
      </div>
      {/* Rendered straight into <body> so it floats above the page content, not behind it with the canvas. */}
      {createPortal(<div ref={tip} className={`${styles.tip} ${ui.glass}`} aria-hidden="true" />, document.body)}
    </>
  );
}

/*
  RenderDriver: asks the canvas to draw every animation frame, EXCEPT
  while the liquid showcase covers the whole screen. Then the 3D world is
  hidden anyway, so we save the graphics chip the work.
*/
function RenderDriver() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (!motion.showcaseCovering) invalidate();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [invalidate]);
  return null;
}
