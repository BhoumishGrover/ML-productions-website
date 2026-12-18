/*
  flight.ts: works out where the visitor is in the scroll.

  Both the 3D camera and the address bar ask the same question: "which
  chapter is in the middle of the screen right now, and how far through
  it are we?" The answer lives here, so they always agree.

  How it works (ported from prototype 07):
  1. Every chapter in the HTML carries data-chapter="<id>".
  2. We measure where each one starts on the page and how tall it is.
  3. For a scroll position, we look at the point halfway down the screen
     and find the chapter it falls inside, plus a progress value from
     0 (just entered) to 1 (about to leave).

  Measurements are cached and only redone when the page size changes
  (window resize, fonts loading, images arriving) or when the chapter
  elements are swapped out. Measuring is slow-ish, and we need the answer
  60 times a second.

  Browser-only: everything here touches `document` and `window`.
*/
import { CHAPTERS, type Chapter } from "@/content/sections";

type Zone = {
  el: HTMLElement;
  chapter: Chapter;
  /** Distance from the top of the page to the top of this chapter, in px. */
  top: number;
  height: number;
};

let zones: Zone[] = [];
let dirty = true;
let watching = false;

/** Start listening for anything that changes the page's layout. Runs once. */
function watchLayout() {
  if (watching) return;
  watching = true;
  const markDirty = () => {
    dirty = true;
  };
  window.addEventListener("resize", markDirty);
  // Fires whenever the page's height changes: fonts swapping in, images loading, etc.
  new ResizeObserver(markDirty).observe(document.body);
}

function measure() {
  zones = [];
  for (const chapter of CHAPTERS) {
    const el = document.querySelector<HTMLElement>(`[data-chapter="${chapter.id}"]`);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    zones.push({ el, chapter, top: rect.top + window.scrollY, height: rect.height });
  }
  dirty = false;
}

function getZones(): Zone[] {
  watchLayout();
  // Re-measure if the layout changed, or if the chapter elements were
  // replaced (for example after moving from /privacy back to the scroll).
  if (dirty || zones.some((z) => !z.el.isConnected) || zones.length === 0) measure();
  return zones;
}

/**
  The screen height to use for "the middle of the screen". Not innerHeight:
  on phones that grows and shrinks as the browser's toolbar slides while
  scrolling, which would nudge the camera on every change of direction.
  The page's own height (clientHeight) stays put.
*/
export const viewH = () => document.documentElement.clientHeight;

/** The chapter at the middle of the screen, and progress through it (0 to 1). */
export function chapterAt(scrollY: number, viewportHeight: number) {
  const list = getZones();
  if (list.length === 0) return null;

  const mid = scrollY + viewportHeight * 0.5;
  for (const zone of list) {
    if (mid >= zone.top && mid < zone.top + zone.height) {
      return { chapter: zone.chapter, progress: (mid - zone.top) / zone.height };
    }
  }
  // Above the first chapter or past the last one: clamp to the ends.
  return mid < list[0].top
    ? { chapter: list[0].chapter, progress: 0 }
    : { chapter: list[list.length - 1].chapter, progress: 1 };
}

/** Where the camera should be along the corridor for this scroll position. */
export function cameraTargetZ(scrollY: number, viewportHeight: number): number {
  const hit = chapterAt(scrollY, viewportHeight);
  if (!hit) return CHAPTERS[0].z[0];
  const [start, end] = hit.chapter.z;
  // Slide from start to end as progress goes from 0 to 1.
  return start + (end - start) * hit.progress;
}

/**
 * The reverse of chapterAt: the scroll position that puts this far through
 * a chapter at the middle of the screen. Measures fresh, because it's used
 * right after the layout changed (a phone rotated).
 */
export function scrollYAt(chapterId: string, progress: number, viewportHeight: number): number | undefined {
  measure();
  const zone = zones.find((z) => z.chapter.id === chapterId);
  return zone && zone.top + zone.height * progress - viewportHeight * 0.5;
}

/** Page position (px) where a chapter begins, used to jump there on load. */
export function chapterTop(chapterId: string): number | undefined {
  return getZones().find((z) => z.chapter.id === chapterId)?.top;
}
