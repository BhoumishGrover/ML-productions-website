"use client";
/*
  Collaborations: chapter 9, "Selected Studios & Collaborations" (heading
  required by the handoff).

  The logos are an airport-style split-flap board (FlapBoard) that
  clatters into place, with a counter rolling up to the number of studios.
*/
import { useRef } from "react";
import { SITE } from "@/content/site";
import { useGSAP, gsap } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
import FlapBoard from "./FlapBoard";
import styles from "./Collaborations.module.css";

export default function Collaborations() {
  const root = useRef<HTMLElement>(null);
  const copy = SITE.collaborations;

  useGSAP(
    () => {
      gsap.from(`.${ui.panel}`, {
        y: 60, opacity: 0, filter: "blur(12px)", duration: 1.2, ease: "expo.out",
        scrollTrigger: { trigger: `.${ui.panel}`, start: "top 85%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-chapter="collaborations" className={styles.collab}>
      <div className={`${ui.panel} ${ui.glass} ${styles.panel}`} data-interactive>
        <h3>{copy.heading}</h3>
        <FlapBoard studios={copy.studios} label={copy.countLabel} />
      </div>
    </section>
  );
}
