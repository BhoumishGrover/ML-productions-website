/*
  motion.ts: live values that many parts of the site read every frame.

  - where the pointer is (the camera sways with it, the dust gets pushed)
  - how fast the page is scrolling (the poster ring spins faster)
  - the colours of the poster selected in the carousel (they tint the 3D world)

  These change dozens of times a second, so they are NOT React state.
  React state would re-draw components on every change and slow the site
  down. This is a plain object that code reads when it needs to, usually
  inside a per-frame loop.

  Browser-only: the listener below is attached on first import in the browser.
*/
import { useSyncExternalStore } from "react";

export const motion = {
  /** Pointer position as -0.5 … 0.5 across the screen (0 = centre). */
  mx: 0,
  my: 0,
  /** Pointer position in pixels. -999 = off screen / not yet moved. */
  px: -999,
  py: -999,
  /** Scroll speed from Lenis. 0 = still. Positive = scrolling down. */
  vel: 0,
  /** Two colours of the poster selected in the carousel (see colorsOf in content/projects.ts). */
  cardTint: ["#2fa6ff", "#2bd9b5"] as [string, string],
  /** The camera's current depth along the 3D corridor (written by CameraRig). */
  camZ: 10,
};

let listening = false;

/** Starts tracking the pointer. Safe to call many times; it attaches once. */
export function trackPointer() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener(
    "pointermove",
    (e) => {
      motion.mx = e.clientX / window.innerWidth - 0.5;
      motion.my = e.clientY / window.innerHeight - 0.5;
      motion.px = e.clientX;
      motion.py = e.clientY;
    },
    { passive: true },
  );
}

/** True on devices with a precise pointer (mouse or trackpad), false on touch screens. */
export function hasFinePointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
}

/**
 * React hook version of hasFinePointer(), for showing different words on
 * touch screens ("Tap…" instead of "Push…"). Re-checks if the device
 * changes (for example a tablet with a keyboard and trackpad attached).
 * The server assumes a mouse.
 */
export function useFinePointer(): boolean {
  return useSyncExternalStore(
    (fn) => {
      const mq = window.matchMedia("(pointer: fine)");
      mq.addEventListener("change", fn);
      return () => mq.removeEventListener("change", fn);
    },
    hasFinePointer,
    () => true,
  );
}

/** True when the visitor has turned on "Reduce Motion" in their device settings. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  // Testing while building locally: ?reducedmotion in the address acts as if the setting were on
  // for the rest of the tab's visit (CSS-only parts still follow the real setting).
  if (process.env.NODE_ENV === "development") {
    if (location.search.includes("reducedmotion")) sessionStorage.setItem("mlp-test-rm", "1");
    if (sessionStorage.getItem("mlp-test-rm")) return true;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The clock for the 3D objects' own movement (tumbling, orbiting, bobbing).
 * With "Reduce Motion" on, it runs at 15% speed, so things drift very
 * slowly instead of spinning.
 */
export function motionTime(t: number): number {
  return prefersReducedMotion() ? t * 0.15 : t;
}

/**
 * Whether the 3D scene should use its phone layout (objects moved up and
 * towards the centre, above the text). True for screens under 860px wide
 * that are also roughly portrait. A small landscape window keeps the
 * desktop layout; otherwise the contact sun would sit right on the headline.
 */
export function isNarrow(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 860 && window.innerWidth / window.innerHeight < 1.2;
}
