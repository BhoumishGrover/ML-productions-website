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

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export { gsap, ScrollTrigger, SplitText, useGSAP };
