/*
  One place to import GSAP from.

  GSAP plugins must be "registered" once before use. Doing it here means
  every component imports from "@/lib/gsap" and gets a ready-to-use copy.

  - ScrollTrigger: runs animations based on scroll position.
  - SplitText: splits a heading into words or letters so each can be
    animated separately (the hero words rising, the contact letters bouncing).
  - useGSAP: a React hook from @gsap/react. Animations (and SplitText
    splits) created inside it are undone automatically when the component
    leaves the page, so nothing piles up.

  Only import this from client components ("use client"), because GSAP
  works with the browser's page and can't run on the server.
*/
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "./motion";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/*
  "Reduce Motion" (leftovers A5, option B): every entrance animation keeps
  its fade but loses its movement. Instead of editing each animation, the
  movement settings (x, y, rotation, scale…) are removed here, once, from
  every gsap.from / gsap.fromTo call. A panel that rose and faded in now
  only fades in; a bounce or pop with no fade simply doesn't happen.
*/
const MOVES = ["x", "y", "z", "xPercent", "yPercent", "rotation", "rotationX", "rotationY", "rotationZ", "scale", "scaleX", "scaleY", "skewX", "skewY"];
if (prefersReducedMotion()) {
  const still = <T,>(vars: T): T => {
    if (!vars || typeof vars !== "object") return vars;
    const copy = { ...vars } as Record<string, unknown>;
    MOVES.forEach((k) => delete copy[k]);
    return copy as T;
  };
  const from = gsap.from.bind(gsap);
  const fromTo = gsap.fromTo.bind(gsap);
  gsap.from = ((targets: gsap.TweenTarget, vars: gsap.TweenVars) => from(targets, still(vars))) as typeof gsap.from;
  gsap.fromTo = ((targets: gsap.TweenTarget, a: gsap.TweenVars, b: gsap.TweenVars) =>
    fromTo(targets, still(a), still(b))) as typeof gsap.fromTo;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
