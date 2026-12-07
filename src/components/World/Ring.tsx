"use client";
/*
  Ring: a tilted ring of 34 poster frames orbiting on its own (after
  cinetic-creatives.com). The camera flies right through it during the
  "Frames from 25 years" chapter. It mixes both of Michelle's lists
  (career and ML Productions), all 40 posters, swapping as it turns.

  - It turns slowly by itself, and faster the faster you scroll.
  - Every frame always faces the camera ("billboarding"), however the ring turns.
  - About twice a second, while the camera is near, a random frame swaps
    its picture and pops back in with a springy scale.
  - Frames fade out as they come very close to the camera (A1, the user's
    pick): blown up that big, the small 3D copies would look soft.

  Frames are portrait (2:3) to fit posters. Images are the posters' small
  3D copies, shared with the floating posters through textures.ts.
*/
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide, MathUtils, Quaternion, Vector3, type Group, type Mesh, type MeshBasicMaterial, type Texture } from "three";
import { CAREER, ML_PRODUCTIONS, texturePath } from "@/content/projects";
import { motion, prefersReducedMotion } from "@/lib/motion";
import { getQuality } from "@/lib/quality";
import { gsap } from "@/lib/gsap";
import { roundedPlane } from "./art";
import { loadTexture } from "./textures";

/* Both lists, interleaved, so neighbouring frames alternate between them. */
const MIXED = CAREER.flatMap((p, i) => (ML_PRODUCTIONS[i] ? [p, ML_PRODUCTIONS[i]] : [p]));

const COUNT = 34;
/*
  Where the ring sits along the corridor. The camera reaches it during the
  Ring chapter (z -100 to -128 in content/sections.ts).
*/
const RING_Z = -126;
/*
  Height of the ring's centre. The ring is tilted towards the camera, so
  its near side dips and its far side rises; at the viewing distance
  (about 17 units) a centre slightly above eye level puts the ring in the
  middle of the screen. (It was -0.5, which sat it low.)
*/
const RING_Y = 0.4;
const RADIUS = 6.6;
/*
  Close-up fade, in units from the camera. With the 48° lens the biggest
  frame (about 2.9 units tall) fills half the screen at ~6.5 and all of it
  at ~3.3, so frames start fading at 6.5 and are gone by 3.5.
*/
const FADE_START = 6.5;
const FADE_GONE = 3.5;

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
  const here = useMemo(() => new Vector3(), []);
  const geometry = useMemo(() => roundedPlane(1.3, 1.95, 0.1), []); // portrait 2:3
  const [frames, setFrames] = useState<Texture[] | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all(MIXED.map((p) => loadTexture(texturePath(p)))).then((t) => {
      if (alive) setFrames(t);
    });
    return () => {
      alive = false;
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ camera, clock }) => {
    const g = ring.current;
    if (!g || !frames) return;
    const t = clock.elapsedTime;

    // Hidden until the camera is close (it showed as a small cluster behind
    // the split text). It appears while the opaque carousel covers the
    // screen, so the switch is never seen.
    g.visible = Math.abs(motion.camZ - RING_Z) < 34;
    if (!g.visible) return;

    // Spin: a slow base speed plus a boost from scroll speed (capped).
    if (!prefersReducedMotion()) g.rotation.y += 0.0025 + Math.min(Math.abs(motion.vel), 60) * 0.0009;

    // Billboard: undo the ring's own rotation, then copy the camera's.
    inverse.copy(g.quaternion).invert();
    // Quality level 4 (lib/quality.ts): every other frame shrinks away, 34 → 17.
    const thin = getQuality() >= 4;
    cards.current.forEach((m, i) => {
      if (!m) return;
      m.quaternion.copy(camera.quaternion).premultiply(inverse);
      // Fade out up close (1 = fully visible from FADE_START away, 0 by FADE_GONE).
      const d = m.getWorldPosition(here).distanceTo(camera.position);
      (m.material as MeshBasicMaterial).opacity = MathUtils.smoothstep(d, FADE_GONE, FADE_START);
      if (thin && i % 2 && m.visible) {
        m.scale.multiplyScalar(0.9);
        if (m.scale.x < 0.02) m.visible = false;
      }
    });

    // Swap a random frame's picture every 0.45s while the camera is within 30 units.
    if (t - lastSwap.current > 0.45 && Math.abs(motion.camZ - RING_Z) < 30) {
      lastSwap.current = t;
      const i = thin ? ((Math.random() * COUNT) / 2 | 0) * 2 : (Math.random() * COUNT) | 0; // even frames only when thinned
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
    <group ref={ring} position={[0, RING_Y, RING_Z]} rotation={[0.16, 0, -0.1]}>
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
          {/* Basic material, tone mapping off: shows the poster's own colours, no lighting; still fades with fog. */}
          <meshBasicMaterial map={frames[i % frames.length]} side={DoubleSide} toneMapped={false} transparent />
        </mesh>
      ))}
    </group>
  );
}
