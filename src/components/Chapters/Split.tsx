"use client";
/*
  Split: "CREATIVE VISION / PRODUCTION DELIVERED". Comes after the career
  posters (so it never covers them) and before the carousel.

  The chapter is 210% of the screen tall (150% on upright screens such as
  phones, where the small words felt like dead scrolling), and its content
  is "sticky" (it stays pinned while you scroll through). As you scroll, the four words
  slide in from opposite edges and meet in the middle. "scrub" ties the
  movement directly to the scroll position, so scrolling back reverses it.
*/
import { useRef } from "react";
import { SITE } from "@/content/site";
import { useGSAP, gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import ui from "@/styles/ui.module.css";
import styles from "./Split.module.css";

export default function Split() {
  const root = useRef<HTMLElement>(null);
  const copy = SITE.split;

  useGSAP(
    () => {
      /*
        The words slide in over the first 55% of the pinned scroll, then the
        credit fades in, and the finished statement holds still for the
        rest, so it can be read before the chapter moves on. (Before, the
        words only met at the very end.)
      */
      const el = root.current!;
      const pinned = () => el.offsetHeight - window.innerHeight; // how far the content stays pinned
      const st = { trigger: el, start: "top top", end: () => `+=${pinned() * 0.55}`, scrub: 0.6 };
      const words = root.current!.querySelectorAll(`.${styles.row} span`);
      // How far each word starts from its place, in % of its width. (The
      // prototype used ±120/160, fully off screen, which left the screen
      // empty for a moment after the posters; these start partly visible.)
      const from = [-70, 70, -90, 90];
      if (prefersReducedMotion()) {
        // "Reduce Motion": the words are already in place and simply fade in.
        gsap.fromTo(words, { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: st });
      } else {
        words.forEach((w, i) => gsap.fromTo(w, { xPercent: from[i] }, { xPercent: 0, ease: "none", scrollTrigger: st }));
      }
      gsap.from(`.${styles.cred}`, {
        opacity: 0, y: 30, ease: "none",
        scrollTrigger: { trigger: el, start: () => `top+=${pinned() * 0.45} top`, end: () => `top+=${pinned() * 0.65} top`, scrub: true },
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
        <p className={`${styles.cred} ${ui.glass}`}>{copy.credit}</p>
      </div>
    </section>
  );
}
