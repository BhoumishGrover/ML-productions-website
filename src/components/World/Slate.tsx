"use client";
/*
  Slate: the 3D clapperboard in the Services chapter.

  Parts:
  - board: a thin box whose front face shows a slate drawn on a canvas
    (production, scene, take, roll and a live running timecode)
  - bar: the fixed striped bar on top
  - stick: the hinged striped clapper, rotating around a pivot at its left end

  On wide screens it sits at depth -11.5, so it's at its biggest, fully in
  view, while the Services card is in the middle of the screen (camera
  around -4), and has flown past by the time About arrives (2026-12-17).
  On upright phones it keeps its old depth (-15) above the text: closer,
  it would hide behind the panel.
  As the camera arrives the clapper snaps shut:
  the stick swings down, a flash of warm light pops, and the board jolts.
  Fly away and it opens again with a springy bounce.

  The slate face redraws about 12 times a second, only while the camera
  is near, so the timecode runs without costing anything elsewhere.
*/
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, PointLight, CanvasTexture } from "three";
import { gsap } from "@/lib/gsap";
import { motion, isNarrow, motionTime } from "@/lib/motion";
import { timecode } from "@/lib/timecode";
import { makeCanvas, canvasTexture, fontFamily, fontsForCanvas } from "./art";

const BLACK = "#15171c";

/** Diagonal black-and-cream stripes for the clapper bars. */
function stripes(flip: boolean): CanvasTexture {
  const [c, x] = makeCanvas(512, 64);
  x.fillStyle = "#17191f";
  x.fillRect(0, 0, 512, 64);
  x.fillStyle = "#ede6d6";
  for (let i = -2; i < 12; i++) {
    const o = i * 64;
    x.beginPath();
    if (flip) {
      x.moveTo(o, 0);
      x.lineTo(o + 32, 0);
      x.lineTo(o + 64, 64);
      x.lineTo(o + 32, 64);
    } else {
      x.moveTo(o + 32, 0);
      x.lineTo(o + 64, 0);
      x.lineTo(o + 32, 64);
      x.lineTo(o, 64);
    }
    x.fill();
  }
  return canvasTexture(c);
}

/** A box with a texture on its front face only (box faces: +x, -x, +y, -y, FRONT, back). */
function FacedBox({ args, map, roughness = 0.5 }: { args: [number, number, number]; map: CanvasTexture; roughness?: number }) {
  return (
    <>
      <boxGeometry args={args} />
      {[0, 1, 2, 3, 5].map((i) => (
        <meshStandardMaterial key={i} attach={`material-${i}`} color={BLACK} roughness={0.55} />
      ))}
      <meshStandardMaterial attach="material-4" map={map} roughness={roughness} />
    </>
  );
}

export default function Slate() {
  const slate = useRef<Group>(null);
  const pivot = useRef<Group>(null);
  const flash = useRef<PointLight>(null);
  const clapped = useRef(false);
  const lastFace = useRef(0);

  // Canvas textures, created once.
  const tex = useMemo(() => {
    const [faceCanvas, faceCtx] = makeCanvas(1024, 736);
    return { faceCtx, face: canvasTexture(faceCanvas), bar: stripes(false), stick: stripes(true) };
  }, []);

  const drawFace = () => {
    const x = tex.faceCtx;
    const font = fontFamily();
    x.fillStyle = "#17191f";
    x.fillRect(0, 0, 1024, 736);
    x.strokeStyle = "rgba(237,230,214,.25)";
    x.lineWidth = 3;
    x.strokeRect(40, 40, 944, 656);
    x.beginPath();
    x.moveTo(40, 250);
    x.lineTo(984, 250);
    x.moveTo(40, 470);
    x.lineTo(984, 470);
    x.moveTo(512, 250);
    x.lineTo(512, 696);
    x.stroke();
    const label = (t: string, X: number, Y: number) => {
      x.fillStyle = "#8f8a7e";
      x.font = `500 26px ${font}`;
      x.fillText(t, X, Y);
    };
    const value = (t: string, X: number, Y: number, size = 44, col = "#ede6d6") => {
      x.fillStyle = col;
      x.font = `700 ${size}px ${font}`;
      x.fillText(t, X, Y);
    };
    label("PRODUCTION", 80, 110);
    value("ML PRODUCTIONS", 80, 200, 70);
    label("SCENE", 80, 310);
    value("VFX PRODUCING", 80, 400, 38);
    label("TAKE", 552, 310);
    value("INDEPENDENT FILM", 552, 400, 34);
    label("ROLL", 80, 530);
    value("GLOBAL VFX", 80, 620, 38);
    label("TIMECODE", 552, 530);
    value(timecode(), 552, 625, 50, "#e3c77e");
    tex.face.needsUpdate = true;
  };

  // First draw once the fonts are ready; free the textures when leaving.
  useEffect(() => {
    fontsForCanvas().then(drawFace);
    return () => {
      tex.face.dispose();
      tex.bar.dispose();
      tex.stick.dispose();
    };
    // drawFace only reads `tex`, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex]);

  const clap = () => {
    clapped.current = true;
    if (!pivot.current || !flash.current || !slate.current) return;
    gsap
      .timeline()
      .to(pivot.current.rotation, { z: 0, duration: 0.32, ease: "power3.in" }) // stick slams down
      .to(flash.current, { intensity: 260, duration: 0.05 }, ">-0.02") // flash pops
      .to(flash.current, { intensity: 0, duration: 1.1, ease: "power2.out" }) // and fades
      .to(slate.current.rotation, { x: 0.12, duration: 0.08, yoyo: true, repeat: 1 }, "<"); // board jolts
  };

  const unclap = () => {
    clapped.current = false;
    if (pivot.current) gsap.to(pivot.current.rotation, { z: 0.5, duration: 0.6, ease: "back.out(2)" });
  };

  useFrame(({ clock }) => {
    const t = motionTime(clock.elapsedTime); // slowed with "Reduce Motion"
    const s = slate.current;
    if (!s) return;
    const narrow = isNarrow();
    const depth = narrow ? -15 : -11.5;
    s.position.set(narrow ? 0.2 : 2.9, (narrow ? 1.7 : 0.1) + Math.sin(t * 0.8) * 0.12, depth);
    s.rotation.y = -0.32 + Math.sin(t * 0.4) * 0.06 + motion.mx * 0.2;
    s.scale.setScalar(narrow ? 0.72 : 1);

    const z = motion.camZ;
    // Camera depths where it shuts, and where it opens again (phones keep their old values).
    const [shutFrom, shutTo, openAbove, openBelow] = narrow ? [-4.5, -20, -2.5, -24] : [-3.5, -16, -1.5, -20];
    if (!clapped.current && z < shutFrom && z > shutTo) clap();
    else if (clapped.current && (z > openAbove || z < openBelow)) unclap();

    flash.current?.position.set(s.position.x, s.position.y + 1, s.position.z + 2);
    if (t - lastFace.current > 0.08 && Math.abs(z - depth - 2) < 14) {
      drawFace();
      lastFace.current = t;
    }
  });

  return (
    <>
      <group ref={slate}>
        <mesh>
          <FacedBox args={[3.2, 2.3, 0.12]} map={tex.face} roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.15 + 0.17, 0]}>
          <FacedBox args={[3.2, 0.34, 0.14]} map={tex.bar} />
        </mesh>
        {/* The pivot sits at the stick's left end, so rotating it swings the stick like a hinge. Starts open (0.5 rad). */}
        <group ref={pivot} position={[-1.6, 1.15 + 0.34 + 0.02, 0]} rotation-z={0.5}>
          <mesh position={[1.6, 0.17, 0]}>
            <FacedBox args={[3.2, 0.34, 0.14]} map={tex.stick} />
          </mesh>
        </group>
      </group>
      {/* The clap's flash of light. Off (intensity 0) until it fires. */}
      <pointLight ref={flash} color="#ffecbe" intensity={0} distance={30} />
    </>
  );
}
