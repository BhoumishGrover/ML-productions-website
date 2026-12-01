"use client";
/*
  Coverflow: chapter 6, the start of Productions & Experience.

  A 3D carousel of poster cards. The selected card faces you; the others
  fan out to the sides, angled and pushed back. Choose a card by:
  - clicking or tapping it
  - the arrow buttons
  - swiping left or right (touch or mouse drag)
  - the left/right arrow keys when the carousel has keyboard focus

  The selected film's colours:
  - softly flood the section background (two blurred layers that crossfade)
  - tint the whole 3D world behind the page (written to motion.activeFilm,
    which the World reads every frame)

  STAND-INS: cards are painted from each film's colours (filmArt).
  Licensed posters replace them later.
*/
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { FILMS, filmArt } from "@/content/films";
import { SITE } from "@/content/site";
import { motion } from "@/lib/motion";
import { useGSAP, gsap } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
import styles from "./Coverflow.module.css";

const N = FILMS.length;

export default function Coverflow() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(1);
  // Two background layers. Each new selection paints the hidden one and fades it in.
  const [bg, setBg] = useState<{ layers: [string, string]; on: 0 | 1 }>({
    layers: [filmArt(FILMS[1].colors), filmArt(FILMS[1].colors)],
    on: 0,
  });
  // Card spacing: tighter on phones. Starts at the desktop value, corrected in the browser.
  const [step, setStep] = useState(200);
  const copy = SITE.productions;

  const select = (i: number) => {
    const next = (i + N) % N; // wrap around at both ends
    setActive(next);
    motion.activeFilm = next;
    setBg((prev) => {
      const on = prev.on === 0 ? 1 : 0;
      const layers: [string, string] = [...prev.layers];
      layers[on] = filmArt(FILMS[next].colors);
      return { layers, on };
    });
  };

  useEffect(() => {
    const fit = () => setStep(window.innerWidth < 860 ? 120 : 200);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useGSAP(
    () => {
      gsap.from(`.${styles.cf}`, {
        y: 140, opacity: 0, rotationX: -18, transformPerspective: 1200, duration: 1.4, ease: "expo.out",
        scrollTrigger: { trigger: `.${styles.cf}`, start: "top 85%" },
      });
    },
    { scope: root },
  );

  /*
    Swipe: remember where the press started; on release anywhere on the
    page, a move of 40px or more changes card. The listener is attached
    once, so it reads the current card from a ref (a box that always holds
    the latest value) instead of the `active` it saw when attached.
  */
  const swipeStart = useRef<number | null>(null);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  const selectRef = useRef(select);
  useEffect(() => {
    selectRef.current = select;
  });
  useEffect(() => {
    const onUp = (e: PointerEvent) => {
      if (swipeStart.current === null) return;
      const dx = e.clientX - swipeStart.current;
      swipeStart.current = null;
      if (Math.abs(dx) > 40) selectRef.current(activeRef.current + (dx < 0 ? 1 : -1));
    };
    window.addEventListener("pointerup", onUp);
    return () => window.removeEventListener("pointerup", onUp);
  }, []);

  const film = FILMS[active];

  return (
    <section ref={root} data-chapter="coverflow" className={styles.cover}>
      <div className={`${styles.bg} ${bg.on === 0 ? styles.bgOn : ""}`} style={{ background: bg.layers[0] }} aria-hidden="true" />
      <div className={`${styles.bg} ${bg.on === 1 ? styles.bgOn : ""}`} style={{ background: bg.layers[1] }} aria-hidden="true" />
      <div className={styles.shade} aria-hidden="true" />

      <div className={styles.head}>
        <div>
          <p className={ui.mono}>{copy.eyebrow}</p>
          <h2>{copy.heading}</h2>
        </div>
        <div className={styles.arrows}>
          <button type="button" className={ui.glass} aria-label="Previous production" onClick={() => select(active - 1)}>
            <ArrowLeft weight="light" aria-hidden="true" />
          </button>
          <button type="button" className={ui.glass} aria-label="Next production" onClick={() => select(active + 1)}>
            <ArrowRight weight="light" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className={styles.cf}
        role="listbox"
        aria-label="Selected productions"
        tabIndex={0}
        data-interactive
        onPointerDown={(e) => (swipeStart.current = e.clientX)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") select(active - 1);
          if (e.key === "ArrowRight") select(active + 1);
        }}
      >
        {FILMS.map((f, n) => {
          // Distance from the selected card, taking the shorter way round.
          let off = n - active;
          if (off > N / 2) off -= N;
          if (off < -N / 2) off += N;
          const a = Math.abs(off);
          return (
            <button
              key={f.title}
              type="button"
              role="option"
              aria-selected={a === 0}
              aria-label={`${f.title}, ${f.kind.toLowerCase()}`}
              tabIndex={a === 0 ? 0 : -1}
              className={styles.card}
              onClick={() => select(n)}
              style={{
                background: filmArt(f.colors),
                transform: `translateX(${off * step}px) translateZ(${-a * 170}px) rotateY(${off === 0 ? 0 : off < 0 ? 42 : -42}deg)`,
                zIndex: 20 - a,
                opacity: a > 3 ? 0 : 1 - a * 0.16,
                boxShadow: a === 0 ? "0 40px 90px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.4)" : "0 24px 50px rgba(0,0,0,.5)",
              }}
            >
              <span className={styles.kind}>{f.kind}</span>
              <span className={styles.title}>{f.title}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.dots} aria-hidden="true">
        {FILMS.map((f, n) => (
          <i key={f.title} className={n === active ? styles.dotOn : undefined} />
        ))}
      </div>
      <p className={styles.caption} aria-live="polite">
        <b>{film.kind}</b>&nbsp;&nbsp;{film.title}
      </p>
      <p className={styles.note}>{copy.note}</p>
    </section>
  );
}
