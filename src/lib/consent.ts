/*
  consent.ts: the visitor's cookie choice, shared by the cookie banner,
  Google Analytics and the booking calendar.

  The rules it follows (EU law as the CNIL reads it, see knowledgehunt.md
  part 10):
  - Nothing that tracks loads until the visitor presses Accept.
  - Accept and Reject are equally easy (the banner gives them equal weight).
  - The choice is remembered for about 6 months, then we ask again.
  - It can be changed any time ("Cookie settings" in the footer).

  Where it's stored: the browser's localStorage, under one key. Storing the
  choice itself is "strictly necessary" and needs no consent.

  States:
  - "unknown": no choice yet (or it expired). The banner shows.
  - "granted": accepted. Analytics loads, the calendar loads by itself.
  - "denied": rejected. Nothing loads; the calendar waits for a click.

  Components read it with useConsent(). It's a tiny store outside React
  (like lib/motion.ts), so every reader updates the moment it changes.
*/
import { useSyncExternalStore } from "react";

export type Consent = "unknown" | "granted" | "denied";

const KEY = "mlp-consent";
const MAX_AGE = 1000 * 60 * 60 * 24 * 182; // about 6 months, in milliseconds

const listeners = new Set<() => void>();
let current: Consent | null = null; // null = not read from storage yet
let settingsOpen = false; // the footer's "Cookie settings" reopened the banner

function emit() {
  listeners.forEach((l) => l());
}

function read(): Consent {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { choice: Consent; at: number } | null;
    if (saved && (saved.choice === "granted" || saved.choice === "denied") && Date.now() - saved.at < MAX_AGE) {
      return saved.choice;
    }
  } catch {
    // Storage blocked or the value is broken: treat it as no choice yet.
  }
  return "unknown";
}

export function getConsent(): Consent {
  current ??= read();
  return current;
}

/** Saves the visitor's choice and tells every reader. */
export function setConsent(choice: "granted" | "denied") {
  current = choice;
  settingsOpen = false;
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() }));
  } catch {
    // Storage blocked: the choice still holds until the page is closed.
  }
  emit();
}

/** The footer's "Cookie settings" link: shows the banner again. */
export function openCookieSettings() {
  settingsOpen = true;
  emit();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/*
  On the server (and during the first render in the browser) the choice
  can't be known, because localStorage only exists in the browser. Reporting
  "pending" there keeps the server's HTML and the browser's first render
  identical, so React doesn't complain. Nothing shows or loads in that state.
*/
export function useConsent(): Consent | "pending" {
  return useSyncExternalStore(subscribe, getConsent, () => "pending");
}

/** True while the banner should be on screen. */
export function useBannerOpen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => settingsOpen || getConsent() === "unknown",
    () => false,
  );
}
