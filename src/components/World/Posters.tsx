"use client";
/*
  Posters: ten rounded poster cards drifting past the camera between the
  About and Productions chapters.

  Interaction (same idea on every device):
  - Mouse: hover a poster and it turns to face you, grows a little, and a
    glass label with its title follows the cursor.
  - Touch: tap a poster for the same effect, held for about 2 seconds.

  How picking works: we turn the pointer position into a ray shooting from
  the camera into the scene (a "raycaster") and ask which poster it hits
  first. Pointers over the glass panels, buttons and the dock are ignored,
  so the HTML stays usable.

  STAND-INS: posters are painted from each film's colours (art.ts).
*/
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { DoubleSide, Raycaster, Vector2, Vector3, type Mesh, type Texture } from "three";
import { FILMS } from "@/content/films";
import { hasFinePointer } from "@/lib/motion";
import { posterTexture, roundedPlane, fontsForCanvas } from "./art";

const COUNT = 10;

/* Where each poster floats: spread around the corridor, stepping deeper. */
const LAYOUT = Array.from({ length: COUNT }, (_, i) => {
  const a = i * 1.15 + 0.4;
  const r = 4.8 + (i % 2) * 1.1;
  return {
    base: new Vector3(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.72, -27 - i * 2.6),
    phase: i * 0.7,
    ry: -Math.cos(a) * 0.4, // resting turn, angled towards the corridor centre
    rz: Math.sin(a) * 0.08,
  };
});

/** Pointers over these HTML parts don't pick posters. */
const isOverUI = (el: EventTarget | null) =>
  el instanceof Element && !!el.closest("[data-interactive], nav, header, a, button");

export default function Posters({ tip }: { tip: RefObject<HTMLDivElement | null> }) {
  const camera = useThree((s) => s.camera);
  const meshes = useRef<(Mesh | null)[]>([]);
  const hover = useRef<number[]>(new Array(COUNT).fill(0)); // 0 = resting, 1 = fully hovered
  const hovered = useRef<Mesh | null>(null);
  const touchUntil = useRef(0);
  const [textures, setTextures] = useState<Texture[] | null>(null);
  const geometry = useMemo(() => roundedPlane(2.1, 3.15, 0.2), []);

  // Paint the poster textures once the fonts are ready.
  useEffect(() => {
    let made: Texture[] = [];
    let alive = true;
    fontsForCanvas().then(() => {
      if (!alive) return;
      made = FILMS.slice(0, COUNT).map(posterTexture);
      setTextures(made);
    });
    return () => {
      alive = false;
      made.forEach((t) => t.dispose());
      geometry.dispose();
    };
  }, [geometry]);

  // Picking: find the poster under the pointer and show its title.
  useEffect(() => {
    const ray = new Raycaster();
    const ndc = new Vector2();
    const pick = (x: number, y: number) => {
      // Screen pixels → -1…1 coordinates that three.js expects.
      ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const targets = meshes.current.filter((m): m is Mesh => !!m);
      const hit = ray.intersectObjects(targets)[0];
      hovered.current = hit ? (hit.object as Mesh) : null;
      const el = tip.current;
      if (!el) return;
      el.style.opacity = hovered.current ? "1" : "0";
      if (hovered.current) {
        el.textContent = String(hovered.current.userData.title);
        el.style.transform = `translate(${Math.min(x + 18, window.innerWidth - el.offsetWidth - 12)}px,${y + 18}px)`;
      }
    };
    const clear = () => {
      hovered.current = null;
      if (tip.current) tip.current.style.opacity = "0";
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (isOverUI(e.target)) clear();
      else pick(e.clientX, e.clientY);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || isOverUI(e.target)) return;
      pick(e.clientX, e.clientY);
      touchUntil.current = performance.now() + 2200;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [camera, tip]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // On touch screens, let go of a tapped poster after ~2 seconds.
    if (!hasFinePointer() && performance.now() > touchUntil.current && hovered.current) {
      hovered.current = null;
      if (tip.current) tip.current.style.opacity = "0";
    }
    meshes.current.forEach((m, i) => {
      if (!m) return;
      const L = LAYOUT[i];
      // Ease towards hovered (1) or resting (0).
      hover.current[i] += ((m === hovered.current ? 1 : 0) - hover.current[i]) * 0.1;
      const h = hover.current[i];
      m.position.y = L.base.y + Math.sin(t * 0.8 + L.phase) * 0.18; // gentle bob
      m.rotation.set(Math.sin(t * 0.6 + L.phase) * 0.05, L.ry * (1 - h), L.rz * (1 - h)); // face the camera when hovered
      m.scale.setScalar(1 + h * 0.22);
    });
  });

  if (!textures) return null;

  return (
    <>
      {textures.map((map, i) => (
        <mesh
          key={FILMS[i].title}
          ref={(m) => {
            meshes.current[i] = m;
          }}
          geometry={geometry}
          position={LAYOUT[i].base}
          userData={{ title: FILMS[i].title }}
        >
          <meshStandardMaterial map={map} roughness={0.45} side={DoubleSide} />
        </mesh>
      ))}
    </>
  );
}
