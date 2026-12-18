"use client";
/*
  Chrome: the parts that stay on screen while everything scrolls.
  - TopBar: the monogram (back to the top) and "Get in touch".
  - Rotate note: on a phone held sideways, a small note suggests turning
    it upright (the site is designed for upright phones). It never blocks
    the site (accessibility rules forbid locking an orientation) and can
    be closed. CSS decides when it shows.
  - Dock: the glass button bar at the bottom, one button per section.
    The active section's button lights up. Its label only shows for a
    moment: when a new section starts, when a button is tapped, or while
    the mouse is over a button (or it has keyboard focus).

  Both are real links (<a href="/about">) so they work without JavaScript.
  With JavaScript, useScrollToSection glides there smoothly instead.
*/
import Image from "next/image";
import Link from "next/link";
import { House, FilmSlate, UserCircle, FilmStrip, EnvelopeSimple, ChatsCircle, DeviceRotate, X } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { SECTIONS, pathOf, type SectionId } from "@/content/sections";
import { SITE } from "@/content/site";
import { useActiveSection } from "@/lib/activeSection";
import { useScrollToSection } from "@/lib/useScrollToSection";
import { useGSAP, gsap } from "@/lib/gsap";
import { useEffect, useRef, useState } from "react";
import { introDelay } from "@/lib/intro";
import ui from "@/styles/ui.module.css";
import styles from "./Chrome.module.css";

/** How long a label stays up after a section change or a tap, in ms (plus the fades). */
const LABEL_MS = 1800;

/* Dock icon and label for each section. */
const DOCK: Record<SectionId, { icon: Icon; label: string }> = {
  home: { icon: House, label: "Home" },
  services: { icon: FilmSlate, label: "Services" },
  about: { icon: UserCircle, label: "About" },
  productions: { icon: FilmStrip, label: "Productions" },
  contact: { icon: EnvelopeSimple, label: "Contact" },
  faq: { icon: ChatsCircle, label: "FAQ" },
};

export default function Chrome({ startsOnHome }: { startsOnHome: boolean }) {
  const active = useActiveSection();
  const [rotateClosed, setRotateClosed] = useState(false);
  const go = useScrollToSection();
  const dock = useRef<HTMLElement>(null);
  const [flash, setFlash] = useState<SectionId | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const first = useRef(true);

  // Show one label for a moment, then let it fade out.
  function showLabel(id: SectionId) {
    clearTimeout(timer.current);
    setFlash(id);
    timer.current = setTimeout(() => setFlash(null), LABEL_MS);
  }

  // A new section started. Skipped on first load: the dock isn't in yet.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    showLabel(active);
  }, [active]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // The dock rises in after the intro. (useGSAP only runs in the browser,
  // which matters because introDelay reads the browser's sessionStorage.)
  useGSAP(() => {
    gsap.from(dock.current, {
      y: 100,
      opacity: 0,
      duration: 1.2,
      ease: "expo.out",
      delay: introDelay(startsOnHome) + 0.6,
    });
  });

  return (
    <>
      <header className={styles.top}>
        <Link className={styles.brand} href="/" onClick={go("home")}>
          <Image src="/images/ml-monogram.png" alt="ML Productions monogram" width={53} height={28} priority />
          <span>ML PRODUCTIONS</span>
        </Link>
        <Link className={styles.link} href="/contact" onClick={go("contact")}>
          GET IN TOUCH
        </Link>
      </header>

      {!rotateClosed && (
        <div className={`${styles.rotate} ${ui.glass}`} role="note">
          <DeviceRotate weight="light" aria-hidden="true" />
          <span>Turn your phone upright for the best view.</span>
          <button type="button" onClick={() => setRotateClosed(true)} aria-label="Close this note">
            <X weight="bold" aria-hidden="true" />
          </button>
        </div>
      )}

      <nav ref={dock} className={`${styles.dock} ${ui.glass}`} aria-label="Primary">
        {SECTIONS.map((s) => {
          const { icon: IconCmp, label } = DOCK[s.id];
          const on = s.id === active;
          return (
            <Link
              key={s.id}
              href={pathOf(s)}
              onClick={(e) => {
                showLabel(s.id);
                go(s.id)(e);
              }}
              className={[on && styles.on, flash === s.id && styles.flash].filter(Boolean).join(" ") || undefined}
              aria-label={label}
              aria-current={on ? "location" : undefined}
            >
              {/* About shows Michelle's own face instead of a generic person icon (2026-12-18). */}
              {s.id === "about" && SITE.about.portrait.src ? (
                <Image src={SITE.about.portrait.src} alt="" width={30} height={30} sizes="30px" className={styles.face} />
              ) : (
                <IconCmp weight="light" aria-hidden="true" />
              )}
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
