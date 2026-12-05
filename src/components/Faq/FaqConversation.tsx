"use client";
/*
  FaqConversation: the /faq chapter as an interview, "In conversation with
  Michelle" (the user's pick, 2026-12-05).

  - The questions are cue cards. Tap one and it appears as your message
    on the right; three typing dots show next to Michelle's photo, then
    her answer fades in word by word on the left. Her answers are her own
    words (content/faq.ts); nothing is made up.
  - It opens with the first question already answered, so it never looks empty.
  - A question already asked isn't repeated: the conversation scrolls back
    to its answer and highlights it.
  - The last card, "Ask Michelle directly", glides to the contact form.
  - Wide screens: heading and cue cards on the left, the conversation on
    the right, staying in view. Phones: heading, then the conversation,
    then the cards; tapping a card brings the conversation back into view.
  - "Reduce Motion": no typing pause, the answer appears at once (the
    word-by-word fade is a CSS animation, which globals.css turns off).

  Accessibility: the cards are buttons; the conversation is a "log" that
  screen readers announce as messages arrive.
*/
import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { useLenis } from "lenis/react";
import { FAQ } from "@/content/faq";
import { SITE } from "@/content/site";
import { prefersReducedMotion } from "@/lib/motion";
import { useScrollToSection } from "@/lib/useScrollToSection";
import styles from "./FaqConversation.module.css";

type Message = { id: number; who: "you" | "michelle"; faq: number; animate: boolean };

const TYPING_MS = 900;

/** intro: the chapter's heading, placed above the cue cards (and above the conversation on phones). */
export default function FaqConversation({ intro }: { intro: ReactNode }) {
  const copy = SITE.faq;
  const about = SITE.about;
  const go = useScrollToSection();
  const lenis = useLenis();
  // Starts mid-conversation: question 1, already answered.
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, who: "you", faq: 0, animate: false },
    { id: 1, who: "michelle", faq: 0, animate: false },
  ]);
  const [typing, setTyping] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const windowEl = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Keep the newest message in view inside the conversation window.
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [messages, typing]);

  const asked = new Set(messages.filter((m) => m.who === "you").map((m) => m.faq));

  function ask(i: number) {
    if (typing) return;
    // Phones: the conversation sits above the cards, so bring it into view.
    if (window.innerWidth < 900 && windowEl.current) {
      lenis?.scrollTo(windowEl.current, { offset: -90, duration: 0.9 });
    }
    // Already asked: scroll back to that answer and highlight it.
    if (asked.has(i)) {
      const answer = log.current?.querySelector<HTMLElement>(`[data-answer="${i}"]`);
      if (answer && log.current) {
        log.current.scrollTo({ top: answer.offsetTop - 16, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
      setFlash(i);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFlash(null), 1600);
      return;
    }
    setMessages((m) => [...m, { id: nextId.current++, who: "you", faq: i, animate: true }]);
    const reply = () => {
      setTyping(false);
      setMessages((m) => [...m, { id: nextId.current++, who: "michelle", faq: i, animate: true }]);
    };
    if (prefersReducedMotion()) return reply();
    setTyping(true);
    timer.current = setTimeout(reply, TYPING_MS);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.intro}>{intro}</div>
      {/* The conversation window. */}
      <div ref={windowEl} className={styles.window} data-interactive>
        <header className={styles.header}>
          <span className={styles.avatar}>
            <Image src={about.portrait.src} alt="" width={96} height={96} sizes="48px" />
          </span>
          <span>
            <b>{about.name}</b>
            <small>{about.role}, ML Productions</small>
          </span>
        </header>

        <div ref={log} className={styles.log} role="log" aria-label={copy.conversationLabel} data-lenis-prevent>
          {messages.map((m) =>
            m.who === "you" ? (
              <div key={m.id} className={`${styles.row} ${styles.you} ${m.animate ? styles.enter : ""}`}>
                <div className={styles.bubble}>
                  <small>{copy.you}</small>
                  {FAQ[m.faq].q}
                </div>
              </div>
            ) : (
              <div
                key={m.id}
                data-answer={m.faq}
                className={`${styles.row} ${styles.her} ${m.animate ? styles.enter : ""} ${flash === m.faq ? styles.flash : ""}`}
              >
                <span className={styles.mini} aria-hidden="true">
                  <Image src={about.portrait.src} alt="" width={64} height={64} sizes="32px" />
                </span>
                <div className={styles.bubble}>
                  <small>{copy.michelle}</small>
                  {m.animate ? <Words text={FAQ[m.faq].a} /> : FAQ[m.faq].a}
                </div>
              </div>
            ),
          )}
          {typing && (
            <div className={`${styles.row} ${styles.her} ${styles.enter}`} aria-hidden="true">
              <span className={styles.mini}>
                <Image src={about.portrait.src} alt="" width={64} height={64} sizes="32px" />
              </span>
              <div className={`${styles.bubble} ${styles.typing}`}>
                <i />
                <i />
                <i />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* The cue cards. */}
      <div className={styles.cues} data-interactive>
        <p className={styles.cueHint}>{copy.cueHint}</p>
        <ol className={styles.cueList}>
          {FAQ.map((f, i) => (
            <li key={f.q}>
              <button
                type="button"
                className={`${styles.cue} ${asked.has(i) ? styles.asked : ""}`}
                onClick={() => ask(i)}
                aria-disabled={typing}
              >
                <span className={styles.num} aria-hidden="true">
                  {asked.has(i) ? <Check weight="bold" /> : String(i + 1).padStart(2, "0")}
                </span>
                <span>{f.q}</span>
              </button>
            </li>
          ))}
          <li>
            <Link href="/contact" onClick={go("contact")} className={`${styles.cue} ${styles.direct}`}>
              <span className={styles.num} aria-hidden="true">
                <ArrowRight weight="bold" />
              </span>
              <span>{copy.askDirect}</span>
            </Link>
          </li>
        </ol>
      </div>
    </div>
  );
}

/** Michelle's answer, fading in word by word (about 20 ms apart). */
function Words({ text }: { text: string }) {
  return (
    <span className={styles.words}>
      {text.split(" ").map((w, i) => (
        <span key={i} style={{ animationDelay: `${i * 20}ms` }}>
          {w}{" "}
        </span>
      ))}
    </span>
  );
}
