"use client";
/*
  Services: chapter 2. A glass panel with three service cards.

  Each card is a button with a front and a back face.
  - Mouse: hovering flips it; moving off flips it back. Clicking does
    nothing.
  - Touch (or pen): a tap flips it, another tap flips it back, since
    phones can't hover.
  - Keyboard: tabbing onto a card flips it, like a hover.
  The button itself never turns, only the layer inside it (see
  Services.module.css for why). When the cards scroll into view they spin in from above.

  The 3D clapperboard that claps as you arrive lives in the World canvas.
*/
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import { useGSAP, gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import ui from "@/styles/ui.module.css";
import styles from "./Services.module.css";

export default function Services() {
  const root = useRef<HTMLElement>(null);
  // Which cards are flipped by a tap. (Hover and keyboard focus flip with CSS alone.)
  const [flipped, setFlipped] = useState<Set<number>>(() => new Set());
  // The one-time hint: the first card turns over by itself, then back (2026-12-17).
  const [demo, setDemo] = useState(false);
  const demoTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(demoTimer.current), []);
  const copy = SITE.services;

  useGSAP(
    () => {
      gsap.from(`.${styles.panel}`, {
        y: 60, opacity: 0, filter: "blur(12px)", duration: 1.2, ease: "expo.out",
        scrollTrigger: { trigger: `.${styles.panel}`, start: "top 85%" },
      });
      // Cards spin in. clearProps removes GSAP's inline transform afterwards
      // so the CSS hover-flip works again.
      gsap.from(`.${styles.flip}`, {
        rotationX: -540, opacity: 0, duration: 1.6, ease: "expo.out", stagger: 0.14, clearProps: "transform",
        scrollTrigger: { trigger: `.${styles.flips}`, start: "top 85%" },
      });
      // Once the panel reaches the middle of the screen, flip the first card
      // over and back, so visitors see the cards turn. Once per visit.
      gsap.timeline({
        scrollTrigger: {
          trigger: `.${styles.panel}`,
          start: "center 55%",
          once: true,
          onEnter: () => {
            if (prefersReducedMotion()) return;
            setDemo(true);
            demoTimer.current = window.setTimeout(() => setDemo(false), 1800);
          },
        },
      });
    },
    { scope: root },
  );

  // What pressed the card last: "mouse", "touch" or "pen". A click from a
  // keyboard (Enter/Space) has no pointer press before it, so it stays "".
  const pressedBy = useRef("");

  const toggle = (i: number) =>
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <section ref={root} data-chapter="services" className={styles.services}>
      <div className={`${styles.panel} ${ui.panel} ${ui.glass}`} data-interactive>
        <p className={ui.mono}>{copy.eyebrow}</p>
        <h2>{copy.heading}</h2>
        <div className={styles.flips}>
          {copy.cards.map((card, i) => (
            <button
              key={card.number}
              type="button"
              className={`${styles.flip} ${flipped.has(i) || (demo && i === 0) ? styles.on : ""}`}
              onPointerDown={(e) => {
                pressedBy.current = e.pointerType;
              }}
              onClick={() => {
                // Only a tap flips the card. Mouse clicks and keyboard presses do nothing.
                if (pressedBy.current === "touch" || pressedBy.current === "pen") toggle(i);
                pressedBy.current = "";
              }}
              aria-pressed={flipped.has(i)}
              aria-label={`${card.title}: ${card.back}`}
            >
              {/* The button stays flat; this inner layer is what turns over. */}
              <span className={styles.card}>
                <span className={styles.front}>
                  <b>{card.number}</b>
                  <span>{card.title}</span>
                </span>
                <span className={styles.back}>
                  <strong>{card.back}</strong>
                  <small>{card.tags}</small>
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
