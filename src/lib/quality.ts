/*
  quality.ts: the site's "quality ladder" for weak phones and computers
  (decision 16 in DECISIONS.md).

  Every visit starts at full quality. While the site runs, QualityMonitor
  (inside the 3D scene) watches how smoothly it draws. If it keeps lagging,
  the level goes up one step, making the site lighter each time:

    0  Full quality
    1  Fewer pixels (sharpness 1.6× → 1.25×)
    2  Fewer pixels (1×), and no live blur behind the glass panels: they
       turn into darker tinted panels instead (blurring what's behind
       every panel, every frame, over the moving 3D world is costly on
       phones; the user's call, 2026-12-18)
    3  Cheaper glass (no real refraction; the most expensive effect)
    4  Fewer ring frames (34 → 17) and less gold dust (70 → 30 specks)

  Rules: it only ever steps down within a visit, never back up, and
  nothing is remembered between visits. Each part fades to its new look.

  "Lagging" is judged against the device's own top speed: about 30 on an
  iPhone in Low Power Mode, 60 on most screens, 120 on fast ones, but
  never more than 60 (QualityMonitor). So a phone capped at 30 by Low
  Power Mode isn't mistaken for a slow phone, and a 120 Hz screen at a
  smooth 80 fps isn't mistaken for a lagging one.
  It's measured at load from the gaps between animation frames (the
  typical short gap, so frames dropped while the page loads don't fool
  it), and raised later if the device ever draws faster than that.

  For testing: add ?quality=3 (any level) to the address to start there.
  The level also shows in the browser console while building locally.
*/
import { useSyncExternalStore } from "react";

export const MAX_LEVEL = 4;

/** Pixel density (sharpness) for each level; the cap at full quality is 1.6. */
export const DPR_BY_LEVEL = [1.6, 1.25, 1, 1, 1];

let level = 0;
let topFps = 60;
const listeners = new Set<() => void>();

/** Level 2 and up: flag the page so globals.css drops the glass blur. */
function syncPage() {
  document.documentElement.toggleAttribute("data-no-blur", level >= 2);
}

/** Testing only: ?quality=N starts the visit at level N. */
if (typeof window !== "undefined") {
  const forced = Number(new URLSearchParams(location.search).get("quality"));
  if (forced > 0) level = Math.min(MAX_LEVEL, Math.floor(forced));
  syncPage();
}

export function getQuality() {
  return level;
}

/** One step lighter (never back up). */
export function stepDown() {
  if (level >= MAX_LEVEL) return;
  level++;
  syncPage();
  if (process.env.NODE_ENV === "development") console.info(`[quality] stepped down to level ${level}`);
  listeners.forEach((fn) => fn());
}

/** React hook: the current level; components re-render when it changes. */
export function useQuality() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getQuality,
    () => 0,
  );
}

export function getTopFps() {
  return topFps;
}

const SPEEDS = [30, 60, 90, 120, 144];
const snap = (fps: number) => SPEEDS.reduce((a, b) => (Math.abs(b - fps) < Math.abs(a - fps) ? b : a));

/** The device just drew this fast for a while: raise the top speed if it's higher. */
export function noteFps(fps: number) {
  const s = snap(fps);
  if (s > topFps) topFps = s;
}

let measuring: Promise<number> | null = null;

/**
 * Measures the device's top frame rate over about a second: the gap
 * between frames at the 25th percentile (a typical short gap) gives the
 * screen's speed even when some frames are dropped by the page loading.
 * Rounded to a common screen speed. Runs once.
 */
export function measureTopFps(): Promise<number> {
  measuring ??= new Promise((resolve) => {
    const gaps: number[] = [];
    let last = 0;
    const tick = (t: number) => {
      if (last) gaps.push(t - last);
      last = t;
      if (gaps.length < 60) return requestAnimationFrame(tick);
      gaps.sort((a, b) => a - b);
      const fps = 1000 / gaps[Math.floor(gaps.length * 0.25)];
      topFps = snap(fps);
      if (process.env.NODE_ENV === "development") console.info(`[quality] top speed ${topFps} fps (measured ${fps.toFixed(0)})`);
      resolve(topFps);
    };
    requestAnimationFrame(tick);
  });
  return measuring;
}
