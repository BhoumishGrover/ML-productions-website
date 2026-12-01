"use client";
/*
  Split: chapter 5. "CREATIVE VISION / PRODUCTION DELIVERED".

  The chapter is 240% of the screen tall, and its content is "sticky" (it
  stays pinned while you scroll through). As you scroll, the four words
  slide in from opposite edges and meet in the middle. "scrub" ties the
  movement directly to the scroll position, so scrolling back reverses it.
*/
import { useRef } from "react";
import { SITE } from "@/content/site";
import { useGSAP, gsap } from "@/lib/gsap";
import styles from "./Split.module.css";

export default function Split() {
  const root = useRef<HTMLElement>(null);
  const copy = SITE.split;

  useGSAP(
    () => {
      // One shared trigger: from the chapter's top hitting the screen top, to its bottom hitting the screen bottom.
      const st = { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 };
      const words = root.current!.querySelectorAll(`.${styles.row} span`);
      const from = [-120, 120, -160, 160]; // how far off screen each word starts, in % of its width
      words.forEach((w, i) => gsap.fromTo(w, { xPercent: from[i] }, { xPercent: 0, ease: "none", scrollTrigger: st }));
      gsap.from(`.${styles.cred}`, {
        opacity: 0, y: 30, ease: "none",
        scrollTrigger: { trigger: root.current, start: "55% bottom", end: "80% bottom", scrub: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-chapter="split" className={styles.split}>
      <div className={styles.sticky}>
        <div className={styles.row}>
          <span>{copy.row1[0]}</span>
          <span className={styles.outline}>{copy.row1[1]}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.outline}>{copy.row2[0]}</span>
          <span>{copy.row2[1]}</span>
        </div>
        <p className={styles.cred}>{copy.credit}</p>
      </div>
    </section>
  );
}
