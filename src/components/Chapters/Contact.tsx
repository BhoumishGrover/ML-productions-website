"use client";
/*
  Contact: chapter 10. A camera viewfinder (corner brackets, blinking REC,
  running timecode) framing "LET'S MAKE IT TOGETHER."

  The headline is split into single letters. When the chapter scrolls
  into view they fall from above, spinning, and bounce into place. Once
  they've landed, hovering a letter (or tapping it on a phone) sends a
  little ripple through its neighbours.

  Under the headline, two ways to get in touch, both visible at once (no
  tabs, no extra clicks), each with a large titled heading and its own
  icon so they're easy to tell apart:
  - "Send a message": the contact form (ContactForm.tsx).
  - "Book a call": the Calendly calendar, embedded (Booking.tsx).
  Wide screens: booking left, message right. Narrow screens (phones,
  upright tablets): they stack with the message FIRST, so visitors aren't
  met by a calendar before they know what it's for.
  Text is set large throughout: many visitors are expected to be older.
  Below them, her details in one row: email, phones (tap to call on
  phones) and LinkedIn.
*/
import { useEffect, useRef } from "react";
import { CalendarBlank, ChatCircleText, EnvelopeSimple, LinkedinLogo, Phone } from "@phosphor-icons/react";
import { SITE } from "@/content/site";
import { timecode } from "@/lib/timecode";
import { useGSAP, gsap, SplitText } from "@/lib/gsap";
import ui from "@/styles/ui.module.css";
import Booking from "./Booking";
import ContactForm from "./ContactForm";
import styles from "./Contact.module.css";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const tc = useRef<HTMLSpanElement>(null);
  const copy = SITE.contact;

  // Timecode: update the text directly 12 times a second (no React re-draws).
  useEffect(() => {
    const id = window.setInterval(() => {
      if (tc.current) tc.current.textContent = timecode();
    }, 1000 / 12);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    (_context, contextSafe) => {
      gsap.from(`.${styles.corner}`, {
        scale: 1.8, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
      // The two panels and the details row rise in after the headline.
      gsap.from(`.${styles.way}, .${styles.details}`, {
        y: 50, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.12, clearProps: "transform,opacity",
        scrollTrigger: { trigger: `.${styles.ways}`, start: "top 85%" },
      });

      document.fonts.ready.then(
        contextSafe!(() => {
          const split = SplitText.create(`.${styles.headline}`, { type: "words,chars" });
          let landed = false;
          gsap.from(split.chars, {
            y: () => -window.innerHeight * 0.6,
            rotation: () => gsap.utils.random(-60, 60),
            opacity: 0,
            duration: 1.4,
            ease: "bounce.out",
            stagger: { each: 0.04, from: "random" },
            onComplete: () => {
              landed = true;
            },
            scrollTrigger: { trigger: root.current, start: "top 55%" },
          });
          // Ripple: the hovered letter and three on each side hop up and back.
          split.chars.forEach((ch, i) =>
            ch.addEventListener("pointerenter", () => {
              if (!landed) return;
              gsap.fromTo(
                split.chars.slice(Math.max(0, i - 3), i + 4),
                { yPercent: 0 },
                { yPercent: -28, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1, stagger: 0.03, overwrite: "auto" },
              );
            }),
          );
        }),
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} data-chapter="contact" className={styles.contact}>
      <div className={styles.finder} data-interactive>
        <i className={`${styles.corner} ${styles.tl}`} />
        <i className={`${styles.corner} ${styles.tr}`} />
        <i className={`${styles.corner} ${styles.bl}`} />
        <i className={`${styles.corner} ${styles.br}`} />
        <span className={styles.rec} aria-hidden="true">
          <i />
          REC
        </span>
        <span ref={tc} className={styles.tc} aria-hidden="true">
          01:00:00:00
        </span>
        <h2 className={styles.headline}>
          {copy.headline} <span className={styles.gold}>{copy.headlineGold}</span>
        </h2>
        <p className={styles.note}>{copy.note}</p>

        <div className={styles.ways}>
          {/* Book a call */}
          <div className={`${styles.way} ${styles.wayBook} ${ui.glass}`}>
            <h3 className={styles.wayTitle}>
              <span className={styles.wayIcon} aria-hidden="true">
                <CalendarBlank weight="duotone" />
              </span>
              {copy.book.title}
            </h3>
            <p className={styles.wayNote}>{copy.book.note}</p>
            <Booking />
          </div>

          {/* Send a message */}
          <div className={`${styles.way} ${styles.wayMessage} ${ui.glass}`}>
            <h3 className={styles.wayTitle}>
              <span className={styles.wayIcon} aria-hidden="true">
                <ChatCircleText weight="duotone" />
              </span>
              {copy.message.title}
            </h3>
            <p className={styles.wayNote}>{copy.message.note}</p>
            <ContactForm />
          </div>
        </div>

        {/* Her details: one click or tap each. */}
        <ul className={styles.details}>
          <li>
            <a href={`mailto:${SITE.email}`}>
              <EnvelopeSimple aria-hidden="true" /> {SITE.email}
            </a>
          </li>
          {SITE.phones.map((p) => (
            <li key={p.tel}>
              <a href={`tel:${p.tel}`}>
                <Phone aria-hidden="true" /> <span className={styles.detailLabel}>{p.label}</span> {p.display}
              </a>
            </li>
          ))}
          <li>
            <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
              <LinkedinLogo aria-hidden="true" /> Michelle Leigh | LinkedIn
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
