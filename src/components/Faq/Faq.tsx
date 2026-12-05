"use client";
/*
  Faq: questions that open smoothly, one at a time, to show the answer.
  Tap a question to open it; tap it again (or another one) to close it.

  Three looks:
  - "compact": plain rows, for the About panel, where space is tight.
  - "takes": film-slate cards ("Take 01"), with a big hollow gold number
    that fills in, and a gold clapper line that draws across the top
    when the card opens.
  - "script": scenes on a screenplay page (the "Before you get in touch"
    chapter). Each question has a scene number in both margins and a
    scene heading; opening one swipes a yellow highlighter across it (as
    actors mark their lines) and unfolds MICHELLE's dialogue, ending in a
    blinking typewriter cursor. The page itself is drawn by FaqChapter.

  The smooth open/close: the answer sits in a grid row that animates
  from 0 to its full height (CSS grid-template-rows 0fr → 1fr), so it
  works on every browser, iPhone Safari included. (The browser's own
  <details> opens instantly and can't be animated everywhere yet.)

  Accessibility: each question is a real button that says whether it's
  open (aria-expanded) and which answer it controls. Closed answers are
  hidden from screen readers and the keyboard (inert).
*/
import { useId, useState } from "react";
import type { FaqItem } from "@/content/faq";
import { ScrollTrigger } from "@/lib/gsap";
import styles from "./Faq.module.css";

type Props = {
  items: readonly FaqItem[];
  look?: "compact" | "takes" | "script";
  numberFrom?: number;
  /** "script" only: a scene heading for each question ("INT. BOARDROOM – DAY"). */
  slugs?: readonly string[];
  /** "script" only: the character name over each answer. */
  speaker?: string;
};

export default function Faq({ items, look = "compact", numberFrom = 1, slugs = [], speaker = "" }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();

  return (
    <div className={`${styles.list} ${styles[look]}`}>
      {items.map((item, i) => {
        const isOpen = open === i;
        const n = String(numberFrom + i).padStart(2, "0");
        const script = look === "script";
        return (
          <div key={item.q} className={`${styles.item} ${isOpen ? styles.open : ""}`}>
            {look === "takes" && <i className={styles.clapper} aria-hidden="true" />}
            <button
              type="button"
              id={`${id}-q${i}`}
              className={styles.question}
              aria-expanded={isOpen}
              aria-controls={`${id}-a${i}`}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              {look === "takes" && (
                <span className={styles.take} aria-hidden="true">
                  <small>Take</small>
                  <b>{n}</b>
                </span>
              )}
              {script && (
                <span className={styles.scene} aria-hidden="true">
                  {numberFrom + i}
                </span>
              )}
              {script ? (
                <span className={styles.text}>
                  <small className={styles.slug} aria-hidden="true">
                    {slugs[i]}
                  </small>
                  <mark>{item.q}</mark>
                </span>
              ) : (
                <span className={styles.text}>{item.q}</span>
              )}
              {script && (
                <span className={`${styles.scene} ${styles.sceneRight}`} aria-hidden="true">
                  {numberFrom + i}
                </span>
              )}
              <span className={styles.icon} aria-hidden="true" />
            </button>
            <div
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              className={styles.answer}
              inert={!isOpen}
              // The page got taller or shorter: let scroll animations re-measure.
              onTransitionEnd={(e) => e.propertyName === "grid-template-rows" && ScrollTrigger.refresh()}
            >
              <div>
                {script ? (
                  <div className={styles.dialogue}>
                    <span className={styles.cue}>{speaker}</span>
                    <p>
                      {item.a}
                      <i className={styles.caret} aria-hidden="true" />
                    </p>
                  </div>
                ) : (
                  <p>{item.a}</p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * The questions as structured data (schema.org FAQPage), so search engines
 * and AI assistants can read them reliably. Invisible on the page.
 */
export function FaqStructuredData({ items }: { items: readonly FaqItem[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
  // "<" is escaped so the text can never close the <script> early.
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}
