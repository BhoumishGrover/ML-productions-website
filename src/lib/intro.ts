/*
  intro.ts: decides whether the film-leader countdown (3, 2, 1) plays.

  It plays once per browser session, on the homepage only:
  - A second visit in the same tab skips it. sessionStorage is a small
    per-tab memory that the browser clears when the tab closes.
  - Arriving directly on /services, /contact, etc. skips it, so people
    who followed a link land straight on what they asked for.
  - "Reduce Motion" turned on skips it.

  The answer is worked out once per page load and remembered, so the
  Leader and the hero animations always agree.
*/
import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./motion";

const KEY = "ml-leader";
let decided: boolean | null = null;

/** Seconds the countdown lasts. The hero animations wait this long. */
export const LEADER_SECONDS = 3.4;

export function leaderPlays(startsOnHome: boolean): boolean {
  if (decided !== null) return decided;
  let seen = false;
  try {
    seen = sessionStorage.getItem(KEY) === "1";
    sessionStorage.setItem(KEY, "1");
  } catch {
    // sessionStorage can be blocked (private mode, strict settings). Then just play it.
  }
  decided = startsOnHome && !seen && !prefersReducedMotion();
  return decided;
}

/** How long hero animations should wait before starting. */
export function introDelay(startsOnHome: boolean): number {
  return leaderPlays(startsOnHome) ? LEADER_SECONDS : 0.2;
}

/* ---------- "has the countdown finished?" as a tiny store ---------- */

let ended = false;
const listeners = new Set<() => void>();

/** Called by the Leader when the countdown ends or is skipped. */
export function markLeaderDone() {
  if (ended) return;
  ended = true;
  listeners.forEach((fn) => fn());
}

/**
 * React hook: true once the countdown is over, or straight away if it
 * isn't playing this visit. The Leader hides itself with it, and the
 * hero uses it to switch on the torch and the light beam.
 * On the server it always says false, so the first HTML matches.
 */
export function useLeaderDone(startsOnHome: boolean): boolean {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => ended || !leaderPlays(startsOnHome),
    () => false,
  );
}
