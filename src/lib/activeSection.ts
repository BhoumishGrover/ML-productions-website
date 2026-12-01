/*
  activeSection.ts: which section the visitor is in right now.

  SectionAddressSync writes it as you scroll. The dock reads it to light
  up the right button.

  This one IS shown on screen, so React needs to know when it changes.
  It only changes a few times per visit (when you cross into a new
  section), so re-drawing the dock then is cheap. React's
  useSyncExternalStore connects a plain value like this to components.
*/
import { useSyncExternalStore } from "react";
import type { SectionId } from "@/content/sections";

let current: SectionId = "home";
const listeners = new Set<() => void>();

export function setActiveSection(id: SectionId) {
  if (id === current) return;
  current = id;
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** React hook: returns the active section and re-draws when it changes. */
export function useActiveSection(): SectionId {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => "home", // value used during server rendering
  );
}
