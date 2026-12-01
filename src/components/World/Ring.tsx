"use client";
/*
  Ring: a tilted ring of 34 film frames orbiting on its own (after
  cinetic-creatives.com). The camera flies right through it during the
  "Frames from 25 years" chapter.

  - It turns slowly by itself, and faster the faster you scroll.
  - Every frame always faces the camera ("billboarding"), however the ring turns.
  - About twice a second, while the camera is near, a random frame swaps
    its picture and pops back in with a springy scale.

  STAND-INS: 24 painted landscape stills (two per film, art.ts).
*/
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide, Quaternion, type Group, type Mesh, type MeshBasicMaterial, type Texture } from "three";
import { FILMS } from "@/content/films";
import { motion, prefersReducedMotion } from "@/lib/motion";
import { gsap } from "@/lib/gsap";
import { frameTexture, roundedPlane, fontsForCanvas } from "./art";

const COUNT = 34;
const RADIUS = 6.6;

/* Each frame's place on the ring and its size (a little varied). */
const SLOTS = Array.from({ length: COUNT }, (_, i) => {
  const a = (i / COUNT) * Math.PI * 2;
  return {
    pos: [Math.cos(a) * RADIUS, Math.sin(a * 3) * 0.55 + (((i * 13) % 5) - 2) * 0.35, Math.sin(a) * RADIUS] as const,
    scale: 0.7 + (((i * 37) % 10) / 10) * 0.8,
  };
});

export default function Ring() {
  const ring = useRef<Group>(null);
  const cards = useRef<(Mesh | null)[]>([]);
  const lastSwap = useRef(0);
  const inverse = useMemo(() => new Quaternion(), []);
  const geometry = useMemo(() => roundedPlane(2.5, 1.56, 0.12), []);
  const [frames, setFrames] = useState<Texture[] | null>(null);

  useEffect(() => {
    let made: Texture[] = [];
    let alive = true;
    fontsForCanvas().then(() => {
      if (!alive) return;
      made = FILMS.flatMap((f, i) => [frameTexture(f, i), frameTexture(f, i + 7)]);
      setFrames(made);
    });
    return () => {
      alive = false;
      made.forEach((t) => t.dispose());
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ camera, clock }) => {
    const g = ring.current;
    if (!g || !frames) return;
    const t = clock.elapsedTime;

    // Spin: a slow base speed plus a boost from scroll speed (capped).
    if (!prefersReducedMotion()) g.rotation.y += 0.0025 + Math.min(Math.abs(motion.vel), 60) * 0.0009;

    // Billboard: undo the ring's own rotation, then copy the camera's.
    inverse.copy(g.quaternion).invert();
    cards.current.forEach((m) => m?.quaternion.copy(camera.quaternion).premultiply(inverse));

    // Swap a random frame's picture every 0.45s while the camera is within 30 units.
    if (t - lastSwap.current > 0.45 && Math.abs(motion.camZ + 74) < 30) {
      lastSwap.current = t;
      const i = (Math.random() * COUNT) | 0;
      const m = cards.current[i];
      if (!m) return;
      const mat = m.material as MeshBasicMaterial;
      mat.map = frames[(Math.random() * frames.length) | 0];
      mat.needsUpdate = true;
      const s = SLOTS[i].scale;
      gsap.fromTo(m.scale, { x: 0, y: 0, z: 0 }, { x: s, y: s, z: s, duration: 0.7, ease: "back.out(1.8)" });
    }
  });

  if (!frames) return null;

  return (
    <group ref={ring} position={[0, -0.5, -74]} rotation={[0.16, 0, -0.1]}>
      {SLOTS.map((slot, i) => (
        <mesh
          key={i}
          ref={(m) => {
            cards.current[i] = m;
          }}
          geometry={geometry}
          position={slot.pos}
          scale={slot.scale}
        >
          {/* Basic material: shows the picture as-is, no lighting; fades with fog. */}
          <meshBasicMaterial map={frames[i % frames.length]} side={DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
