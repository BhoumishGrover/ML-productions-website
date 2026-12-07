"use client";
/*
  Coverflow: "ML Productions: VFX Partnerships". Michelle's 19 ML
  Productions projects (business development for VFX studios; per the
  handoff, not on-screen credits).

  A 3D carousel of poster cards. The selected card faces you; the others
  fan out to the sides, angled and pushed back. Choose a card by:
  - clicking or tapping it
  - the arrow buttons
  - swiping left or right (touch or mouse drag)
  - the left/right arrow keys when the front card has keyboard focus
    (only the front card is a Tab stop; focus moves with it)

  The background is the selected poster itself, blown up to fill the
  section and lightly blurred, so the image is still recognisable, as if
  the card were lifted out of it. It sits on a solid base (so the 3D
  world doesn't show through). Two layers crossfade when the card changes.
  The poster's colours (see colorsOf) also tint the 3D world around the
  section (written to motion.cardTint, which the World reads every frame).

  Posters are shown with Next's <Image>, which sends each visitor a copy
  sized for the card (at most 280px wide) instead of the 1000px file.
*/
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { ML_PRODUCTIONS, colorsOf, labelOf } from "@/content/projects";
import { SITE } from "@/content/site";
import { motion } from "@/lib/motion";
import { useGSAP, gsap } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
import styles from "./Coverflow.module.css";

const LIST = ML_PRODUCTIONS;
const N = LIST.length;
/**
 * The background for a poster: the full-size web copy (1000×1500), so it
 * stays recognisable when stretched across the screen with a light blur.
 */
const flood = (i: number) => `url("${LIST[i].image}") center / cover no-repeat`;

export default function Coverflow() {
  const root = useRef<HTMLElement>(null);
  // Starts on the first (most recognisable) poster.
  const [active, setActive] = useState(0);
  // Two background layers. Each new selection paints the hidden one and fades it in.
  const [bg, setBg] = useState<{ layers: [string, string]; on: 0 | 1 }>({
    layers: [flood(0), flood(0)],
    on: 0,
  });
  // Card spacing: tighter on phones. Starts at the desktop value, corrected in the browser.
  const [step, setStep] = useState(200);
  const copy = SITE.productions;

  const select = (i: number) => {
    const next = (i + N) % N; // wrap around at both ends
    setActive(next);
    const [a, b] = colorsOf(LIST[next]);
    motion.cardTint = [a, b];
    setBg((prev) => {
      const on = prev.on === 0 ? 1 : 0;
      const layers: [string, string] = [...prev.layers];
      layers[on] = flood(next);
      return { layers, on };
    });
  };

  useEffect(() => {
    // Gap between cards, from the card's width (which the CSS sizes to the
    // screen): about 60% of a card on phones, so the neighbours just peek in
    // at the sides, and about 70% elsewhere.
    const fit = () => {
      const card = root.current?.querySelector<HTMLElement>("[role=option]");
      const share = window.innerWidth < 700 ? 0.62 : 0.72;
      setStep(Math.round((card?.offsetWidth ?? 280) * share));
    };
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

  // Tint the 3D world with the first poster's colours from the start.
  useEffect(() => {
    const [a, b] = colorsOf(LIST[0]);
    motion.cardTint = [a, b];
  }, []);

  const film = LIST[active];

  return (
    <section ref={root} data-chapter="coverflow" className={styles.cover}>
      <div className={styles.backdrop} aria-hidden="true">
        <div className={`${styles.bg} ${bg.on === 0 ? styles.bgOn : ""}`} style={{ background: bg.layers[0] }} />
        <div className={`${styles.bg} ${bg.on === 1 ? styles.bgOn : ""}`} style={{ background: bg.layers[1] }} />
        <div className={styles.shade} />
      </div>

      <div className={styles.head}>
        <div>
          <p className={ui.mono}>{copy.eyebrow}</p>
          <h2>{copy.heading}</h2>
        </div>
      </div>

      <div
        className={styles.cf}
        role="listbox"
        aria-label={copy.heading}
        data-interactive
        onPointerDown={(e) => (swipeStart.current = e.clientX)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          const next = (active + (e.key === "ArrowRight" ? 1 : -1) + N) % N;
          select(next);
          // Only the front card is a Tab stop, so keyboard focus follows it to the front.
          requestAnimationFrame(() =>
            root.current?.querySelectorAll<HTMLElement>("[role=option]")[next]?.focus({ preventScroll: true }),
          );
        }}
      >
        {LIST.map((f, n) => {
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
              aria-label={labelOf(f)}
              tabIndex={a === 0 ? 0 : -1}
              className={styles.card}
              onClick={() => select(n)}
              style={{
                transform: `translateX(${off * step}px) translateZ(${-a * 170}px) rotateY(${off === 0 ? 0 : off < 0 ? 42 : -42}deg)`,
                zIndex: 20 - a,
                opacity: a > 3 ? 0 : 1 - a * 0.16,
                boxShadow: a === 0 ? "0 40px 90px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.4)" : "0 24px 50px rgba(0,0,0,.5)",
              }}
            >
              <Image
                src={f.image}
                alt=""
                fill
                sizes="(orientation: portrait) and (min-width: 700px) 46vw, (orientation: portrait) 66vw, 280px"
                className={styles.poster}
                // The three cards nearest the front load first; the rest wait until needed.
                loading={a <= 2 ? "eager" : "lazy"}
                draggable={false}
              />
            </button>
          );
        })}
      </div>

      {/* The arrows sit under the cards, above the dots, on every screen. */}
      <div className={styles.arrows}>
        <button type="button" className={ui.glass} aria-label="Previous production" onClick={() => select(active - 1)}>
          <ArrowLeft weight="light" aria-hidden="true" />
        </button>
        <button type="button" className={ui.glass} aria-label="Next production" onClick={() => select(active + 1)}>
          <ArrowRight weight="light" aria-hidden="true" />
        </button>
      </div>
      <div className={styles.dots} aria-hidden="true">
        {LIST.map((f, n) => (
          <i key={f.title} className={n === active ? styles.dotOn : undefined} />
        ))}
      </div>
      <p className={styles.caption} aria-live="polite">
        {labelOf(film)}
      </p>
      <p className={styles.note}>{copy.note}</p>
    </section>
  );
}
