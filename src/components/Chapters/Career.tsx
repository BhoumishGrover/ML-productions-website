"use client";
/*
  Career: "Studio & Production Career". The projects Michelle worked on
  directly, as a studio executive, producer, production supervisor or
  coordinator.

  The posters themselves are 3D cards in the World canvas (World/Posters.tsx).
  This chapter comes straight after About and is a long stretch of scroll
  (400% of the screen), so the camera drifts slowly past all 21 of them, with a small glass label that
  stays pinned while they go by. Hover a poster (tap on phones) to see its
  title and year.
*/
import { useRef } from "react";
import { SITE } from "@/content/site";
import { useFinePointer } from "@/lib/motion";
import { useGSAP, gsap } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
import styles from "./Career.module.css";

export default function Career() {
  const root = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const copy = SITE.career;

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
      <div className={`${styles.panel} ${ui.panel} ${ui.glass}`}>
        <p className={ui.mono}>{copy.eyebrow}</p>
        <h2>{copy.heading}</h2>
        <p>{fine ? copy.hintMouse : copy.hintTouch}</p>
      </div>
    </section>
  );
}
