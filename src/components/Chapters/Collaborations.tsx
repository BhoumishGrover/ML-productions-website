"use client";
/*
  Collaborations: chapter 9, "Selected Studios & Collaborations" (heading
  required by the handoff).

  STAND-IN: text wordmarks. These get replaced by the supplied logo files
  (24 logos, mostly SVG, are in Michelle's Drive) when you say so.
*/
import { useRef } from "react";
import { SITE } from "@/content/site";
import { useGSAP, gsap } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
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
        <div className={styles.names}>
          {copy.names.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
