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
import { useRef } from "react";
import { createPortal } from "react-dom";
import { Canvas } from "@react-three/fiber";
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
import QualityMonitor from "./QualityMonitor";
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
          /* Pixel density capped at 1.6, like the prototype. QualityMonitor lowers it on weak devices. */
          dpr={[1, 1.6]}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.toneMappingExposure = 1.05; // a touch brighter than default, as in the prototype
          }}
        >
          {/* Watches the frame rate and makes the scene lighter on weak devices (lib/quality.ts). */}
          <QualityMonitor />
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
