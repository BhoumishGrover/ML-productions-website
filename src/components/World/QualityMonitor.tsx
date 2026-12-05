"use client";
/*
  QualityMonitor: watches how smoothly the 3D scene draws and makes the
  site lighter, one step at a time, if it keeps lagging (lib/quality.ts).

  - Waits for the device's top speed (measured at load) and ignores the
    first 1.5 seconds, while the scene is still setting up.
  - Then counts frames in 2-second windows. If a window averages under 75%
    of the top speed (about 45 fps on a 60 screen, 22 on a 30 screen), it
    steps down a level, waits 1.5 seconds and measures again.
    The reference is capped at 60: on a 120 Hz screen, 80 fps still looks
    smoother than any 60 Hz screen, so it only counts as lagging below 45
    there too (the user's call, 2026-12-05). Low Power Mode (30) stays 22.
  - Ignores time when the tab is in the background (drawing pauses then).
  - Applies the level's pixel density (sharpness) to the canvas.
*/
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { DPR_BY_LEVEL, MAX_LEVEL, getQuality, getTopFps, measureTopFps, noteFps, stepDown, useQuality } from "@/lib/quality";

const WINDOW = 2; // seconds per measurement
const LAG = 0.75; // below 75% of top speed = lagging
const SETTLE = 1.5; // seconds to wait at start and after each step

export default function QualityMonitor() {
  const setDpr = useThree((s) => s.setDpr);
  const level = useQuality();
  const m = useRef({ ready: false, start: -1, frames: 0, waitUntil: SETTLE });

  // Sharpness for this level (never above the screen's own).
  useEffect(() => {
    setDpr(Math.min(window.devicePixelRatio, DPR_BY_LEVEL[level]));
  }, [level, setDpr]);

  useEffect(() => {
    measureTopFps().then(() => (m.current.ready = true));
    const reset = () => (m.current.start = -1);
    document.addEventListener("visibilitychange", reset);
    return () => document.removeEventListener("visibilitychange", reset);
  }, []);

  useFrame(({ clock }) => {
    const s = m.current;
    const t = clock.elapsedTime;
    if (!s.ready || t < s.waitUntil || document.hidden) return;
    if (s.start < 0) {
      s.start = t;
      s.frames = 0;
      return;
    }
    s.frames++;
    const span = t - s.start;
    if (getQuality() >= MAX_LEVEL) return void (span >= WINDOW && (s.start = -1)); // nothing lighter left
    if (span < WINDOW) return;
    const fps = s.frames / span;
    noteFps(fps); // the device proved it can draw this fast
    if (fps < Math.min(getTopFps(), 60) * LAG) {
      stepDown();
      s.waitUntil = t + SETTLE;
    }
    s.start = -1;
  });

  return null;
}
