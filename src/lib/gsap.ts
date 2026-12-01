/*
  One place to import GSAP from.

  GSAP plugins must be "registered" once before use. Doing it here means
  every component imports from "@/lib/gsap" and gets a ready-to-use copy,
  instead of each file registering plugins itself.

  - ScrollTrigger: runs animations based on scroll position.
  - useGSAP: a React hook from @gsap/react. Animations created inside it
    are cleaned up automatically when the component leaves the page,
    so they don't pile up and slow the site down.

  SplitText and Flip get added here when the chapters that use them are built.

  Only import this from client components (files starting with "use client"),
  because GSAP works with the browser's page and can't run on the server.
*/
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };
