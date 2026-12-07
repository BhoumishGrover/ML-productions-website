"use client";
/*
  SectionAddressSync: connects the scroll position and the address bar.

  It draws nothing. It does three jobs:

  1. ON LOAD: if the visitor opened /about (say), jump straight to the
     About chapter so the page starts there.

  2. WHILE SCROLLING: when the chapter in the middle of the screen belongs
     to a different section, swap the address bar to that section's
     address (/services, /about, ...) and update the browser-tab title.

  The swap uses history.replaceState: it changes the address WITHOUT
  loading a new page. Next.js 16 supports this officially. "replace"
  (not "push") means scrolling doesn't fill up the Back button's history:
  pressing Back still leaves the site, as people expect.

  3. ON ROTATE / RESIZE: stays in the same chapter (the layout changes,
     so the same pixel position would be somewhere else).

  It also remembers the exact scroll position when the visitor leaves for
  a plain page (Privacy, 404), and jumps back there when they return
  (lib/returnSpot.ts).
*/
import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import {
  SECTIONS,
  entryChapter,
  sectionById,
  pathOf,
  fullTitle,
  type SectionId,
} from "@/content/sections";
import { chapterAt, chapterTop, scrollYAt } from "@/lib/flight";
import { setActiveSection } from "@/lib/activeSection";
import { saveSpot, takeReturnSpot } from "@/lib/returnSpot";

/** True on the scroll's own addresses (/, /services…), false on Privacy and other pages. */
const onScrollPage = () => SECTIONS.some((s) => pathOf(s) === location.pathname);

type LenisLike = { resize: () => void; scrollTo: (y: number, o: { immediate: boolean; force: boolean }) => void };

/**
 * Jumps to a saved spot once the page is tall enough to reach it. Coming
 * back from Privacy, the plain page is still on screen for a moment, so
 * the site's full height isn't there yet and an early jump gets cut short.
 */
function jumpToSpot(lenis: LenisLike, y: number) {
  let tries = 0;
  const go = () => {
    if (document.documentElement.scrollHeight < y + window.innerHeight && tries++ < 60) {
      requestAnimationFrame(go); // up to ~1 second
      return;
    }
    lenis.resize(); // Lenis re-measures the page before jumping
    lenis.scrollTo(y, { immediate: true, force: true });
  };
  document.fonts.ready.then(() => requestAnimationFrame(go));
}

export default function SectionAddressSync({ start }: { start: SectionId }) {
  // Which section the address bar currently shows.
  const current = useRef<SectionId>(start);
  // Makes sure the load-time jump happens only once.
  const jumped = useRef(false);
  // The latest scroll position, saved as "the spot" when the scroll is left.
  const lastY = useRef(0);
  // Which chapter is mid-screen and how far through it, kept for a rotate (Job 3).
  const place = useRef<{ id: string; progress: number } | null>(null);
  // True while the screen is being rotated or resized: the page height is
  // changing under the scroll position, so what's mid-screen is meaningless.
  const resizing = useRef(false);

  // Job 2: runs on every Lenis scroll step.
  const lenis = useLenis(() => {
    // Opening Privacy scrolls the page to the top while the scroll is still
    // mounted (Next.js keeps it alive in the background). Ignore that, or it
    // would overwrite the spot and the address.
    if (!onScrollPage() || resizing.current) return;
    lastY.current = window.scrollY;
    const hit = chapterAt(window.scrollY, window.innerHeight);
    if (hit) place.current = { id: hit.chapter.id, progress: hit.progress };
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

    const firstChapter = entryChapter(start);
    if (!firstChapter) return;
    // Back from Privacy (or the 404 page)? Then return to the exact spot.
    const spot = takeReturnSpot();

    // Wait for the fonts, because they change the text height and so where
    // each chapter starts. Then jump with no animation (immediate).
    if (spot) return jumpToSpot(lenis, spot.y);
    document.fonts.ready.then(() => {
      const top = start === "home" ? 0 : chapterTop(firstChapter.id);
      if (top !== undefined) lenis.scrollTo(top, { immediate: true, force: true });
    });
  }, [lenis, start]);

  // Coming back to an already-loaded scroll (Next.js keeps the page alive in
  // the background while Privacy is open, so Job 1 doesn't run again):
  // return to the spot. On a fresh load Job 1 has already used the mark.
  useEffect(() => {
    if (!lenis) return;
    const spot = takeReturnSpot();
    if (spot) jumpToSpot(lenis, spot.y);
  }, [lenis]);

  // Job 3: rotating a phone or tablet (or resizing the window) changes every
  // chapter's height, so the same scroll position would land in another
  // chapter. When the width changes, wait for it to settle, then return to
  // the same chapter, the same distance through it. Height-only changes
  // (a phone's toolbar sliding in and out while scrolling) are left alone.
  useEffect(() => {
    if (!lenis) return;
    let width = window.innerWidth;
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      if (window.innerWidth === width || !onScrollPage()) return;
      width = window.innerWidth;
      resizing.current = true;
      clearTimeout(timer);
      timer = setTimeout(() => {
        resizing.current = false;
        const p = place.current;
        const y = p && scrollYAt(p.id, p.progress, window.innerHeight);
        if (y == null) return;
        lenis.resize(); // Lenis re-measures the page before jumping
        lenis.scrollTo(y, { immediate: true, force: true });
      }, 300);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(timer);
    };
  }, [lenis]);

  // Leaving the scroll for another page (e.g. Privacy): remember where we were.
  // (By now the address already shows the new page; checking it skips React's
  // development-only "unmount and mount again" test, which isn't a real exit.)
  useEffect(
    () => () => {
      if (onScrollPage()) return;
      saveSpot({ path: pathOf(sectionById(current.current)), y: lastY.current });
    },
    [],
  );

  return null;
}
