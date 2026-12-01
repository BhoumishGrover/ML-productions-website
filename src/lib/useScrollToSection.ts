"use client";
/*
  useScrollToSection: smooth-scrolls to a section when a link is clicked.

  Links stay real links (<a href="/contact">), so they work without
  JavaScript and search engines can follow them. When JavaScript is
  running, we stop the normal page load and glide there with Lenis
  instead. The address bar then updates by itself as the section arrives
  (SectionAddressSync handles that).
*/
import { useCallback } from "react";
import type { MouseEvent } from "react";
import { useLenis } from "lenis/react";
import { CHAPTERS, type SectionId } from "@/content/sections";
import { chapterTop } from "./flight";

export function useScrollToSection() {
  const lenis = useLenis();

  return useCallback(
    (id: SectionId) => (e: MouseEvent<HTMLAnchorElement>) => {
      const first = CHAPTERS.find((c) => c.section === id);
      const top = id === "home" ? 0 : first && chapterTop(first.id);
      if (!lenis || top === undefined) return; // fall back to a normal link
      e.preventDefault();
      lenis.scrollTo(top, { duration: 1.6 });
    },
    [lenis],
  );
}
