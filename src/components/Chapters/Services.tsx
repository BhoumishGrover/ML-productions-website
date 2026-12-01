"use client";
/*
  Services: chapter 2. A glass panel with three service cards.

  Each card is a button with a front and a back face. Hover (mouse) or
  tap (touch) flips it over, so phones get the same interaction as
  desktops. When the cards scroll into view they spin in from above.

  The 3D clapperboard that claps as you arrive lives in the World canvas.
*/
import { useRef, useState } from "react";
import { SITE } from "@/content/site";
import { useGSAP, gsap } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
import styles from "./Services.module.css";

export default function Services() {
  const root = useRef<HTMLElement>(null);
  // Which cards are flipped by a tap. (Hover flips with CSS alone.)
  const [flipped, setFlipped] = useState<Set<number>>(() => new Set());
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
    },
    { scope: root },
  );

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
              className={`${styles.flip} ${flipped.has(i) ? styles.on : ""}`}
              onClick={() => toggle(i)}
              aria-pressed={flipped.has(i)}
              aria-label={`${card.title}: ${card.back}`}
            >
              <span className={styles.front}>
                <b>{card.number}</b>
                <span>{card.title}</span>
              </span>
              <span className={styles.back}>
                <strong>{card.back}</strong>
                <small>{card.tags}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
