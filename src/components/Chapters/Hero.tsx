"use client";
/*
  Hero: chapter 1, the homepage's first screen.

  Layers, back to front:
  1. Torch: a LIDAR-style line drawing of a film set (SVG) that's only
     visible inside a soft circle following the pointer, like a flashlight.
     With no pointer (or before you move it) the circle drifts on its own.
  2. Scan ring: a thin gold circle around the torch.
  3. Top light: a bulb and a light beam that flickers on, with dust motes.
  4. The glass panel with the headline. Its words rise in one by one.

  The glass film reel and pebbles are 3D objects in the World canvas, not here.

  "Live": the torch and beam wait for the leader countdown to finish.
  When it's skipped (or doesn't play), they start straight away.
*/
import Link from "next/link";
import { useEffect, useRef } from "react";
import { SITE } from "@/content/site";
import { introDelay, useLeaderDone } from "@/lib/intro";
import { useGSAP, gsap, SplitText } from "@/lib/gsap";
import { useScrollToSection } from "@/lib/useScrollToSection";
import ui from "@/styles/ui.module.css";
import styles from "./Hero.module.css";

/* The light beam's floating dust motes: drift direction, duration, delay, start position. */
const MOTES = [
  { dx: 40, dy: -120, t: 9, d: 0, left: "46%", top: "60%" },
  { dx: -60, dy: -90, t: 11, d: 2, left: "55%", top: "70%" },
  { dx: 30, dy: -160, t: 13, d: 1, left: "40%", top: "80%" },
  { dx: -20, dy: -140, t: 10, d: 4, left: "60%", top: "55%" },
  { dx: 70, dy: -80, t: 12, d: 3, left: "50%", top: "40%" },
  { dx: -50, dy: -110, t: 14, d: 6, left: "34%", top: "88%" },
];

export default function Hero({ startsOnHome }: { startsOnHome: boolean }) {
  const root = useRef<HTMLElement>(null);
  // Live = the leader countdown is over (or isn't playing this visit).
  const live = useLeaderDone(startsOnHome);
  const go = useScrollToSection();
  const copy = SITE.hero;

  // The torch follows the pointer while it's over the hero.
  useEffect(() => {
    const hero = root.current;
    if (!hero) return;
    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      hero.style.animation = "none"; // stop the automatic drift once the visitor takes over
      hero.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      hero.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Entrance animations, scoped to this component (useGSAP cleans them up).
  useGSAP(
    (_context, contextSafe) => {
      const delay = introDelay(startsOnHome);
      gsap.from(`.${styles.panel}`, { y: 50, opacity: 0, filter: "blur(14px)", duration: 1.5, ease: "expo.out", delay });
      /*
        Wait for fonts so SplitText measures the real letter widths.
        contextSafe() keeps animations created later (after the wait)
        inside useGSAP's automatic clean-up.
      */
      document.fonts.ready.then(
        contextSafe!(() => {
          const split = SplitText.create(`.${styles.headline}`, { type: "words", mask: "words" });
          gsap.from(split.words, { yPercent: 110, filter: "blur(8px)", duration: 1.3, ease: "expo.out", stagger: 0.06, delay: delay + 0.2 });
        }),
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} data-chapter="hero" className={`${styles.hero} ${live ? styles.live : ""}`}>
      <div className={styles.torch} aria-hidden="true">
        <svg viewBox="0 0 1440 860" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#C9A95A" strokeWidth="1">
          <g opacity=".22">
            <path d="M0 100H1440M0 200H1440M0 300H1440M0 400H1440M0 500H1440M0 600H1440M0 700H1440M0 800H1440" />
            <path d="M120 0V860M240 0V860M360 0V860M480 0V860M600 0V860M720 0V860M840 0V860M960 0V860M1080 0V860M1200 0V860M1320 0V860" />
          </g>
          <path d="M0 600L160 520 300 560 470 450 640 540 820 470 1000 560 1180 480 1440 570" />
          <path d="M0 700L240 640 520 690 800 630 1100 700 1440 660" />
          <path d="M160 520L240 640M470 450L520 690M820 470L800 630M1180 480L1100 700M300 560L520 690M640 540L800 630M1000 560L1100 700" opacity=".6" />
          <g opacity=".45">
            <path d="M720 640L-300 860M720 640L200 860M720 640L560 860M720 640L880 860M720 640L1240 860M720 640L1740 860M0 760H1440M0 820H1440" />
          </g>
          <rect x="1080" y="400" width="84" height="52" strokeDasharray="4 4" />
          <rect x="1164" y="412" width="26" height="26" />
          <path d="M1122 452L1080 560M1122 452L1164 560M1122 452L1122 566" />
          <path d="M1164 426L1440 330M1164 426L1440 520" strokeDasharray="2 6" opacity=".7" />
          <circle cx="300" cy="260" r="40" strokeDasharray="3 5" />
          <path d="M300 220V300M260 260H340" opacity=".6" />
        </svg>
        {copy.scanLabels.map((l) => (
          <span key={l.text} style={{ left: l.left, top: l.top }}>
            {l.text}
          </span>
        ))}
      </div>
      <div className={styles.scanring} aria-hidden="true" />
      <div className={styles.bulb} aria-hidden="true" />
      <div className={styles.beam} aria-hidden="true">
        {MOTES.map((m, i) => (
          <i
            key={i}
            style={
              {
                "--dx": `${m.dx}px`,
                "--dy": `${m.dy}px`,
                "--t": `${m.t}s`,
                "--d": `${m.d}s`,
                left: m.left,
                top: m.top,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className={`${styles.panel} ${ui.panel} ${ui.glass}`} data-interactive>
        <p className={ui.mono}>{copy.eyebrow}</p>
        <h1 className={styles.headline}>
          {copy.headline} <em>{copy.headlineGold}</em>
        </h1>
        <p>{copy.body}</p>
        <div className={styles.cta}>
          <Link className={`${ui.btn} ${ui.btnGold}`} href="/services" onClick={go("services")}>
            {copy.primary}
          </Link>
          <Link className={`${ui.btn} ${ui.btnLine}`} href="/contact" onClick={go("contact")}>
            {copy.secondary}
          </Link>
        </div>
      </div>
    </section>
  );
}
