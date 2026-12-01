"use client";
/*
  SectionAddressSync: connects the scroll position and the address bar.

  It draws nothing. It does two jobs:

  1. ON LOAD: if the visitor opened /about (say), jump straight to the
     About chapter so the page starts there.

  2. WHILE SCROLLING: when the chapter in the middle of the screen belongs
     to a different section, swap the address bar to that section's
     address (/services, /about, ...) and update the browser-tab title.

  The swap uses history.replaceState: it changes the address WITHOUT
  loading a new page. Next.js 16 supports this officially. "replace"
  (not "push") means scrolling doesn't fill up the Back button's history:
  pressing Back still leaves the site, as people expect.
*/
import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import {
  CHAPTERS,
  sectionById,
  pathOf,
  fullTitle,
  type SectionId,
} from "@/content/sections";
import { chapterAt, chapterTop } from "@/lib/flight";
import { setActiveSection } from "@/lib/activeSection";

export default function SectionAddressSync({ start }: { start: SectionId }) {
  // Which section the address bar currently shows.
  const current = useRef<SectionId>(start);
  // Makes sure the load-time jump happens only once.
  const jumped = useRef(false);

  // Job 2: runs on every Lenis scroll step.
  const lenis = useLenis(() => {
    const hit = chapterAt(window.scrollY, window.innerHeight);
    if (!hit || hit.chapter.section === current.current) return; // same section, nothing to do

    current.current = hit.chapter.section;
    setActiveSection(current.current); // lights up the matching dock button
    const section = sectionById(current.current);
    window.history.replaceState(null, "", pathOf(section));
    document.title = fullTitle(section);
  });

  // Job 1: runs once Lenis is ready (useLenis returns undefined for a moment first).
  useEffect(() => {
    if (!lenis || jumped.current) return;
    jumped.current = true;
    setActiveSection(start);

    // Stop the browser restoring an old scroll position on refresh.
    // The address already says where to be, so we handle it ourselves.
    window.history.scrollRestoration = "manual";

    const firstChapter = CHAPTERS.find((c) => c.section === start);
    if (!firstChapter) return;

    // Wait for the fonts, because they change the text height and so where
    // each chapter starts. Then jump with no animation (immediate).
    document.fonts.ready.then(() => {
      const top = start === "home" ? 0 : chapterTop(firstChapter.id);
      if (top !== undefined) lenis.scrollTo(top, { immediate: true, force: true });
    });
  }, [lenis, start]);

  return null;
}
