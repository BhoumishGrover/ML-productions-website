"use client";
/*
  About: chapter 3. Michelle's portrait drops in on a string, bounces,
  then hangs and sways gently. Beside it, a glass panel with her
  credentials and three value cards that bob up and down.

  Sequence (a GSAP timeline, which plays steps in order):
  1. reveal the hanger (it starts hidden so it never flashes early)
  2. drop the polaroid from above with a bounce, while the string extends
  3. switch on the endless CSS sway
*/
import Image from "next/image";
import { useRef } from "react";
import { SITE } from "@/content/site";
import { useGSAP, gsap } from "@/lib/gsap";
import Faq from "@/components/Faq/Faq";
import { FAQ } from "@/content/faq";
import ui from "@/styles/ui.module.css";
import styles from "./About.module.css";

export default function About() {
  const root = useRef<HTMLElement>(null);
  const copy = SITE.about;

  useGSAP(
    () => {
      const hang = `.${styles.hang}`;
      gsap.set(hang, { autoAlpha: 0 });
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top 65%" } })
        .set(hang, { autoAlpha: 1 })
        .from(`.${styles.swing}`, { y: -window.innerHeight * 0.8, rotation: 18, duration: 1.5, ease: "bounce.out" })
        .from(`.${styles.string}`, { scaleY: 0, duration: 0.8, ease: "power2.out" }, "<") // "<" = start together with the previous step
        .add(() => root.current?.querySelector(hang)?.classList.add(styles.swinging));

      gsap.from(`.${styles.panel}`, {
        y: 60, opacity: 0, filter: "blur(12px)", duration: 1.2, ease: "expo.out",
        scrollTrigger: { trigger: `.${styles.panel}`, start: "top 85%" },
      });
      gsap.from(`.${styles.value}`, {
        y: 50, opacity: 0, duration: 1, ease: "back.out(1.6)", stagger: 0.12, clearProps: "transform",
        scrollTrigger: { trigger: `.${styles.values}`, start: "top 90%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-chapter="about" className={styles.about}>
      <div className={styles.hang} data-interactive>
        <i className={styles.string} aria-hidden="true" />
        <div className={styles.swing}>
          <figure className={styles.polaroid}>
            <Image
              src={copy.portrait.src}
              width={copy.portrait.width}
              height={copy.portrait.height}
              /* Load straight away, not when scrolled near: on /about it's the
                 biggest thing on screen at load, and Next.js warns if that's lazy. */
              loading="eager"
              /* Shown at most 280px wide, so Next.js sends a small copy, not the full 1304px file. */
              sizes="280px"
              alt="Portrait of Michelle V. Leigh, founder of ML Productions"
            />
            <figcaption>
              {copy.name}
              <small>{copy.role}</small>
            </figcaption>
          </figure>
        </div>
      </div>

      <div className={`${styles.panel} ${ui.panel} ${ui.glass}`} data-interactive>
        <p className={ui.mono}>{copy.eyebrow}</p>
        <h2>{copy.name}</h2>
        <p>{copy.body}</p>
        <div className={styles.values}>
          {copy.values.map((v, i) => (
            <div key={v.big} className={styles.value} style={{ animationDelay: `${-i * 1.5}s` }}>
              <b>{v.big}</b>
              <span>{v.small}</span>
            </div>
          ))}
        </div>
        {/* The 3 questions about Michelle herself (content/faq.ts). */}
        <p className={`${ui.mono} ${styles.faqLabel}`}>{SITE.faq.about}</p>
        <Faq items={FAQ.filter((f) => f.group === "who")} />
      </div>
    </section>
  );
}
