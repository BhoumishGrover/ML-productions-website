"use client";
/*
  BackToSite: the <main> of the plain pages (Privacy, 404), plus the
  "Back to the site" link (BackLink).

  Going back returns the visitor to where they were on the site, not the
  top (lib/returnSpot.ts): if they came from the site in this tab, it's
  the browser's Back; otherwise (they opened Privacy directly) it's "/".

  Clicking the empty area around the content panel, or pressing Esc, does
  the same. Only clicks on the backdrop itself count: clicks inside the
  panel (on text, links, the Cookie settings button) work as normal, so
  text can still be selected.
*/
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSpot, markReturning } from "@/lib/returnSpot";

function useBack() {
  const router = useRouter();
  return () => (getSpot() ? router.back() : router.push("/"));
}

export default function BackToSite({ className, children }: { className: string; children: React.ReactNode }) {
  const back = useBack();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Esc closes the page, unless the cookie banner is open (Esc then belongs to it).
      if (e.key === "Escape" && !document.querySelector('[aria-label="Cookie choice"]')) back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Arriving back on the scroll from here (any way, including the browser's
  // Back button) returns to the spot.
  useEffect(markReturning, []);

  return (
    <main
      className={className}
      data-world-backdrop
      onClick={(e) => {
        if (e.target === e.currentTarget) back();
      }}
    >
      {children}
    </main>
  );
}

/** "Back to the site" in the top bar. A real link to "/" that goes back to the spot when it can. */
export function BackLink({ className, children }: { className: string; children: React.ReactNode }) {
  const back = useBack();
  return (
    <Link
      href="/"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        back();
      }}
    >
      {children}
    </Link>
  );
}
