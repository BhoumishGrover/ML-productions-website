"use client";
/*
  RingIntro: a small panel, pinned at the top right for the whole chapter,
  while the camera approaches and then flies through the orbiting ring of
  posters (the ring itself is in the World canvas).
*/
import { useRef } from "react";
import { SITE } from "@/content/site";
import { useGSAP, gsap } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
import styles from "./RingIntro.module.css";

export default function RingIntro() {
  const root = useRef<HTMLElement>(null);
  const copy = SITE.ring;

  useGSAP(
    () => {
      gsap.from(`.${styles.panel}`, {
        y: 60, opacity: 0, filter: "blur(12px)", duration: 1.2, ease: "expo.out",
        scrollTrigger: { trigger: `.${ui.panel}`, start: "top 85%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-chapter="ring" className={styles.ring}>
      <div className={`${styles.panel} ${ui.panel} ${ui.glass}`} data-interactive>
        <p className={ui.mono}>{copy.eyebrow}</p>
        <h2>{copy.heading}</h2>
        <p>{copy.body}</p>
      </div>
    </section>
  );
}
