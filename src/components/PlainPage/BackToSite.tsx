"use client";
/*
  BackToSite: the <main> of the plain pages (Privacy, 404). Clicking the
  empty area around the content panel, or pressing Esc, goes back to the
  site, the same as the "Back to the site" link in the top bar.

  Only clicks on the backdrop itself count: clicks inside the panel (on
  text, links, the Cookie settings button) work as normal, so text can
  still be selected.
*/
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function BackToSite({ className, children }: { className: string; children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Esc closes the page, unless the cookie banner is open (Esc then belongs to it).
      if (e.key === "Escape" && !document.querySelector('[aria-label="Cookie choice"]')) router.push("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <main
      className={className}
      data-world-backdrop
      onClick={(e) => {
        if (e.target === e.currentTarget) router.push("/");
      }}
    >
      {children}
    </main>
  );
}
