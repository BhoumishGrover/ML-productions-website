"use client";
/*
  Posters: Michelle's 21 career posters ("Studio & Production Career"),
  as rounded cards drifting past the camera during the Career chapter,
  right after About. The most recognisable come first, so they appear first.

  Interaction (same idea on every device):
  - Mouse: hover a poster and it turns to face you, grows a little, and a
    glass label with its title and year follows the cursor.
  - Touch: tap a poster for the same effect, held for about 2 seconds.

  How picking works: we turn the pointer position into a ray shooting from
  the camera into the scene (a "raycaster") and ask which poster it hits
  first. Pointers over the glass panels, buttons and the dock are ignored,
  so the HTML stays usable.

  The images are the posters' small 3D copies (400×600), loaded through
  textures.ts.
*/
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { DoubleSide, Raycaster, Vector2, Vector3, type Mesh, type Texture } from "three";
import { CAREER, labelOf, texturePath } from "@/content/projects";
import { hasFinePointer } from "@/lib/motion";
import { roundedPlane } from "./art";
import { loadTexture } from "./textures";

const COUNT = CAREER.length;

/*
  Where each poster floats: spread around the corridor, stepping deeper.
  1.8 units apart, from z -38 to -74. About ends at -24, so the first
  poster is still well ahead (and dim in the fog) while About is on
  screen; the last one leaves the frame as the Career chapter ends
  (-68), just before the split text (see content/sections.ts).
*/
const LAYOUT = Array.from({ length: COUNT }, (_, i) => {
  const a = i * 1.15 + 0.4;
  const r = 4.8 + (i % 2) * 1.1;
  return {
    base: new Vector3(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.72, -38 - i * 1.8),
    phase: i * 0.7,
    ry: -Math.cos(a) * 0.4, // resting turn, angled towards the corridor centre
    rz: Math.sin(a) * 0.08,
  };
});

/**
  Pointers over these HTML parts don't pick posters. On the plain pages
  (Privacy, 404: they carry data-world-backdrop) nothing is picked at all,
  since the 3D world is only a backdrop there.
*/
const isOverUI = (el: EventTarget | null) =>
  !!document.querySelector("[data-world-backdrop]") ||
  (el instanceof Element && !!el.closest("[data-interactive], nav, header, a, button"));

export default function Posters({ tip }: { tip: RefObject<HTMLDivElement | null> }) {
  const camera = useThree((s) => s.camera);
  const meshes = useRef<(Mesh | null)[]>([]);
  const hover = useRef<number[]>(new Array(COUNT).fill(0)); // 0 = resting, 1 = fully hovered
  const hovered = useRef<Mesh | null>(null);
  const touchUntil = useRef(0);
  const [textures, setTextures] = useState<Texture[] | null>(null);
  const geometry = useMemo(() => roundedPlane(2.1, 3.15, 0.2), []);

  // Load the poster images. (They stay cached for the ring, so they aren't disposed here.)
  useEffect(() => {
    let alive = true;
    Promise.all(CAREER.map((p) => loadTexture(texturePath(p)))).then((t) => {
      if (alive) setTextures(t);
    });
    return () => {
      alive = false;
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
    // Scrolling moves the posters out from under a still cursor, so drop the label.
    window.addEventListener("scroll", clear, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", clear);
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
          key={CAREER[i].title}
          ref={(m) => {
            meshes.current[i] = m;
          }}
          geometry={geometry}
          position={LAYOUT[i].base}
          userData={{ title: labelOf(CAREER[i]) }}
        >
          {/*
            Basic material + toneMapped off: the poster shows its own colours
            exactly. (A lit, shiny material picked up the white studio
            reflections and the scene's colour grading, which washed them out.)
          */}
          <meshBasicMaterial map={map} side={DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}
