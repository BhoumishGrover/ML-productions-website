"use client";
/*
  Contact: chapter 10. A camera viewfinder (corner brackets, blinking REC,
  running timecode) framing "LET'S MAKE IT TOGETHER."

  The headline is split into single letters. When the chapter scrolls
  into view they fall from above, spinning, and bounce into place. Once
  they've landed, hovering a letter (or tapping it on a phone) sends a
  little ripple through its neighbours.

  Behind it, the physics pills (Pills.tsx) fall in and pile up along the
  bottom edge, so they settle on the very floor of the site.

  For now the button opens an email. The contact form and the Calendly
  booking calendar come later (both decided, see DECISIONS.md).
*/
import { useEffect, useRef } from "react";
import { SITE } from "@/content/site";
import { timecode } from "@/lib/timecode";
import { useGSAP, gsap, SplitText } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
import Pills from "./Pills";
import styles from "./Contact.module.css";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const tc = useRef<HTMLSpanElement>(null);
  const copy = SITE.contact;

  // Timecode: update the text directly 12 times a second (no React re-draws).
  useEffect(() => {
    const id = window.setInterval(() => {
      if (tc.current) tc.current.textContent = timecode();
    }, 1000 / 12);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    (_context, contextSafe) => {
      gsap.from(`.${styles.corner}`, {
        scale: 1.8, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });

      document.fonts.ready.then(
        contextSafe!(() => {
          const split = SplitText.create(`.${styles.headline}`, { type: "words,chars" });
          let landed = false;
          gsap.from(split.chars, {
            y: () => -window.innerHeight * 0.6,
            rotation: () => gsap.utils.random(-60, 60),
            opacity: 0,
            duration: 1.4,
            ease: "bounce.out",
            stagger: { each: 0.04, from: "random" },
            onComplete: () => {
              landed = true;
            },
            scrollTrigger: { trigger: root.current, start: "top 55%" },
          });
          // Ripple: the hovered letter and three on each side hop up and back.
          split.chars.forEach((ch, i) =>
            ch.addEventListener("pointerenter", () => {
              if (!landed) return;
              gsap.fromTo(
                split.chars.slice(Math.max(0, i - 3), i + 4),
                { yPercent: 0 },
                { yPercent: -28, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1, stagger: 0.03, overwrite: "auto" },
              );
            }),
          );
        }),
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} data-chapter="contact" className={styles.contact}>
      {/* The physics pills pile up on this chapter's floor, behind the viewfinder. */}
      <Pills />
      <div className={styles.finder} data-interactive>
        <i className={`${styles.corner} ${styles.tl}`} />
        <i className={`${styles.corner} ${styles.tr}`} />
        <i className={`${styles.corner} ${styles.bl}`} />
        <i className={`${styles.corner} ${styles.br}`} />
        <span className={styles.rec} aria-hidden="true">
          <i />
          REC
        </span>
        <span ref={tc} className={styles.tc} aria-hidden="true">
          01:00:00:00
        </span>
        <h2 className={styles.headline}>
          {copy.headline} <span className={styles.gold}>{copy.headlineGold}</span>
        </h2>
        <a className={`${ui.btn} ${ui.btnGold} ${styles.btn}`} href={`mailto:${SITE.email}`}>
          {copy.button}
        </a>
        <small>{copy.note}</small>
      </div>
    </section>
  );
}
