"use client";
/*
  Chrome: the parts that stay on screen while everything scrolls.
  - TopBar: the monogram (back to the top) and "Get in touch".
  - Dock: the glass button bar at the bottom, one button per section.
    The active section's button lights up and shows its label.

  Both are real links (<a href="/about">) so they work without JavaScript.
  With JavaScript, useScrollToSection glides there smoothly instead.
*/
import Image from "next/image";
import Link from "next/link";
import { House, FilmSlate, UserCircle, FilmStrip, EnvelopeSimple } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { SECTIONS, pathOf, type SectionId } from "@/content/sections";
import { useActiveSection } from "@/lib/activeSection";
import { useScrollToSection } from "@/lib/useScrollToSection";
import { useGSAP, gsap } from "@/lib/gsap";
import { useRef } from "react";
import { introDelay } from "@/lib/intro";
import ui from "@/styles/ui.module.css";
import styles from "./Chrome.module.css";

/* Dock icon and label for each section. */
const DOCK: Record<SectionId, { icon: Icon; label: string }> = {
  home: { icon: House, label: "Home" },
  services: { icon: FilmSlate, label: "Services" },
  about: { icon: UserCircle, label: "About" },
  productions: { icon: FilmStrip, label: "Productions" },
  contact: { icon: EnvelopeSimple, label: "Contact" },
};

export default function Chrome({ startsOnHome }: { startsOnHome: boolean }) {
  const active = useActiveSection();
  const go = useScrollToSection();
  const dock = useRef<HTMLElement>(null);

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

      <nav ref={dock} className={`${styles.dock} ${ui.glass}`} aria-label="Primary">
        {SECTIONS.map((s) => {
          const { icon: IconCmp, label } = DOCK[s.id];
          const on = s.id === active;
          return (
            <Link
              key={s.id}
              href={pathOf(s)}
              onClick={go(s.id)}
              className={on ? styles.on : undefined}
              aria-label={label}
              aria-current={on ? "location" : undefined}
            >
              <IconCmp weight="light" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
