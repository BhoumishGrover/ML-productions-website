"use client";
/*
  Reel: the hero's gold glass film reel, with nine glass pebbles orbiting it.

  The reel = a thick ring (torus), six small rings for the spool holes and
  a hub cylinder. It tumbles slowly. The pebbles (spheres, capsules and
  diamonds in gold, rose and blue glass) circle it on tilted orbits.
  On narrow screens it moves up and to the centre, above the text panel,
  and shrinks (NARROW_SCALE) so the phone screen has some breathing room.
  On upright tablets it moves left, so most of it stays on screen.
*/
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { isNarrow, motionTime } from "@/lib/motion";
import Glass from "./Glass";

const HOLES = Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2);
const PEBBLE_TINTS = ["#ffe2a8", "#ffc6d8", "#c6e8ff"];
/* Orbit settings per pebble: start angle, radius, speed, height. */
const PEBBLES = Array.from({ length: 9 }, (_, i) => ({
  a: (i / 9) * Math.PI * 2,
  r: 2.6 + (i % 3) * 0.5,
  s: 0.25 + (i % 4) * 0.08,
  y: ((i % 3) - 1) * 0.7,
}));

/** Size of the reel and its pebble orbits on phones (1 = desktop size). */
const NARROW_SCALE = 0.56;

export default function Reel() {
  const reel = useRef<Group>(null);
  const pebbles = useRef<(Mesh | null)[]>([]);

  useFrame(({ clock, size }) => {
    const t = motionTime(clock.elapsedTime); // slowed with "Reduce Motion"
    const g = reel.current;
    if (!g) return;
    const narrow = isNarrow();
    const k = narrow ? NARROW_SCALE : 1;
    // Across: 2.4 on laptops; nearer the middle as the screen gets taller (an upright iPad is about 1.0).
    const x = narrow ? 0.3 : Math.min(2.4, Math.max(0.3, (size.width / size.height) * 2.2 - 0.6));
    g.position.set(x, narrow ? 1.55 : 0.5, 0);
    g.scale.setScalar(k);
    g.rotation.set(Math.sin(t * 0.3) * 0.25 + 0.15, Math.sin(t * 0.22) * 0.7 - 0.35, t * 0.12);

    PEBBLES.forEach((p, i) => {
      const m = pebbles.current[i];
      if (!m) return;
      const a = p.a + t * p.s;
      m.position.set(
        g.position.x + Math.cos(a) * p.r * k,
        g.position.y + (p.y + Math.sin(t + p.a) * 0.3) * k,
        Math.sin(a) * p.r * 0.6 * k,
      );
      m.rotation.set(t * p.s * 2, t * p.s * 3, 0);
      m.scale.setScalar(k);
    });
  });

  return (
    <>
      <group ref={reel}>
        <mesh>
          <torusGeometry args={[1.7, 0.42, 64, 160]} />
          <Glass tint="#e0a84a" irid={0.7} attenuationDistance={0.9} envMapIntensity={1.6} />
        </mesh>
        {HOLES.map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0]}>
            <torusGeometry args={[0.32, 0.07, 24, 64]} />
            <Glass tint="#fff0c2" irid={0.5} />
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.26, 0.26, 0.3, 48]} />
          <Glass tint="#ffe0a0" irid={0.4} />
        </mesh>
      </group>

      {PEBBLES.map((_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            pebbles.current[i] = m;
          }}
        >
          {i % 3 === 0 && <icosahedronGeometry args={[0.34, 4]} />}
          {i % 3 === 1 && <capsuleGeometry args={[0.18, 0.5, 12, 32]} />}
          {i % 3 === 2 && <octahedronGeometry args={[0.32, 0]} />}
          <Glass tint={PEBBLE_TINTS[i % 3]} irid={0.8} />
        </mesh>
      ))}
    </>
  );
}
