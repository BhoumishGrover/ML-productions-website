/*
  returnSpot.ts: remembers where the visitor was on the main scroll, so
  coming back from a plain page (Privacy, 404) lands them in the same
  place instead of at the top.

  - Leaving the scroll: SectionAddressSync saves the address and the
    exact scroll position ("the spot").
  - On the plain page: it marks that a plain page was shown.
  - Arriving back on the scroll (the "Back to the site" link, a click
    outside the panel, Esc, or the browser's Back button): SectionAddressSync
    sees the mark and jumps to the spot.

  Kept in sessionStorage: one browser tab only, gone when the tab closes.
*/
const SPOT = "mlp-return";
const RETURNING = "mlp-returning";

type Spot = { path: string; y: number };

export function saveSpot(spot: Spot) {
  sessionStorage.setItem(SPOT, JSON.stringify(spot));
}

/** The saved spot, if any (whether or not we're returning). */
export function getSpot(): Spot | null {
  try {
    return JSON.parse(sessionStorage.getItem(SPOT) ?? "null");
  } catch {
    return null;
  }
}

export function markReturning() {
  sessionStorage.setItem(RETURNING, "1");
}

/** The spot to jump to, only when arriving back from a plain page. Clears the mark. */
export function takeReturnSpot(): Spot | null {
  const returning = sessionStorage.getItem(RETURNING) === "1";
  sessionStorage.removeItem(RETURNING);
  return returning ? getSpot() : null;
}
