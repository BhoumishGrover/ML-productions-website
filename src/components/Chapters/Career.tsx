"use client";
/*
  Career: "Studio & Production Career". The projects Michelle worked on
  directly, as a studio executive, producer, production supervisor or
  coordinator.

  The posters themselves are 3D cards in the World canvas (World/Posters.tsx).
  This chapter comes straight after About and is a long stretch of scroll
  (400% of the screen), so the camera drifts slowly past all 21 of them, with a small glass label that
  stays pinned while they go by. Hover a poster (tap on phones) to see its
  title and year, or press the gold "See all titles" button for the whole
  list (the user's pick, 2026-12-07). The list opens in a card above the
  label, so the pinned label never grows into the dock; Esc, the button
  again or a tap outside the list closes it. Closed, the same
  list stays readable by screen readers.
*/
import { useEffect, useId, useRef, useState } from "react";
import { CAREER } from "@/content/projects";
import { SITE } from "@/content/site";
import { useFinePointer } from "@/lib/motion";
import { useGSAP, gsap } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
import styles from "./Career.module.css";

export default function Career() {
  const root = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const copy = SITE.career;
  const [open, setOpen] = useState(false);
  const listId = useId();
  const list = useRef<HTMLUListElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // While open, a tap or click anywhere outside the list closes it. The button is
  // left out: its own click already toggles, and closing here first would reopen it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!list.current?.contains(t) && !toggle.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useGSAP(
    () => {
      gsap.from(`.${ui.panel}`, {
        y: 60, opacity: 0, filter: "blur(12px)", duration: 1.2, ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-chapter="career" className={styles.career}>
      {/* No data-interactive: the posters behind stay hoverable around it. */}
      <div
        className={`${styles.panel} ${ui.panel} ${ui.glass}`}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      >
        <p className={ui.mono}>{copy.eyebrow}</p>
        <h2>{copy.heading}</h2>
        <p aria-hidden="true">{fine ? copy.hintMouse : copy.hintTouch}</p>
        <button
          ref={toggle}
          type="button"
          className={`${ui.btn} ${ui.btnGold} ${styles.allTitles}`}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
        >
          {open ? copy.hideTitles : copy.allTitles}
        </button>
        {/* The posters are 3D only, so this list is their text version: always there for
            screen readers, and shown on screen when opened. */}
        <ul
          ref={list}
          id={listId}
          className={open ? styles.titles : ui.srOnly}
          data-interactive
          data-lenis-prevent
        >
          {CAREER.map((p) => (
            <li key={p.title}>
              {p.title} <span>({p.year})</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
