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
import { DoubleSide, Raycaster, Vector2, type Mesh, type Texture } from "three";
import { CAREER, labelOf, texturePath } from "@/content/projects";
import { hasFinePointer, motionTime } from "@/lib/motion";
import { roundedPlane } from "./art";
import { loadTexture } from "./textures";

const COUNT = CAREER.length;

/*
  Where each poster floats: spread around the corridor, stepping deeper.
  1.5 units apart, from z -40 to -70. About ends at -24, so the first
  poster is still well ahead (and dim in the fog) while About is on
  screen; the last one leaves the frame as the Career chapter ends
  (-68), just before the split text (see content/sections.ts).

  The spread is packed fairly close round the centre so several posters
  are in view at once. Its width follows the screen's shape (see spread()):
  on a tall phone screen the posters sit much closer to the middle, and are
  a little smaller, or most of them would be off the sides.
*/
const LAYOUT = Array.from({ length: COUNT }, (_, i) => {
  const a = i * 1.15 + 0.4;
  const r = 3.6 + (i % 2) * 0.9;
  return {
    x: Math.cos(a) * r * 1.35, // across, at full (laptop) width
    y: Math.sin(a) * r * 0.75,
    z: -40 - i * 1.5,
    phase: i * 0.7,
    ry: -Math.cos(a) * 0.4, // resting turn, angled towards the corridor centre
    rz: Math.sin(a) * 0.08,
  };
});

/**
 * How wide the spread is (1 = laptop) and how big each poster is, for the
 * screen's width ÷ height. A 16:10 laptop is 1.6; an upright phone about 0.46.
 */
function spread(aspect: number) {
  const f = Math.min(1, Math.max(0.42, aspect / 1.6));
  return { width: f, size: 0.62 + 0.38 * f };
}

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

  useFrame(({ clock, size }) => {
    const t = motionTime(clock.elapsedTime); // slowed with "Reduce Motion"
    const fit = spread(size.width / size.height);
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
      m.position.set(L.x * fit.width, L.y + Math.sin(t * 0.8 + L.phase) * 0.18, L.z); // gentle bob
      m.rotation.set(Math.sin(t * 0.6 + L.phase) * 0.05, L.ry * (1 - h), L.rz * (1 - h)); // face the camera when hovered
      m.scale.setScalar(fit.size * (1 + h * 0.22));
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
          position={[LAYOUT[i].x, LAYOUT[i].y, LAYOUT[i].z]}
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
