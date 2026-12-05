"use client";
/*
  Booking: Michelle's Calendly calendar, embedded inline in the Contact
  chapter, so visitors pick a time without leaving the site.

  How it loads:
  - Calendly's script (widget.js) and the calendar are heavy, so nothing
    loads until the panel is about to scroll into view.
  - Then we load the script once and ask it to draw the calendar into our
    box (Calendly.initInlineWidget). The calendar itself is an <iframe>,
    a page from calendly.com shown inside ours.

  Two fixes it needs on this site:
  - Lenis (smooth scroll) switches off clicks on every iframe while it's
    active. The panel carries data-lenis-prevent and its CSS turns clicks
    back on for the calendar (see Contact.module.css).
  - hide_gdpr_banner=1 hides Calendly's own cookie banner, because the site
    has its own.

  Cookies: Calendly sets its own cookies, so the calendar loads by itself
  only for visitors who accepted cookies (lib/consent.ts). Everyone else
  sees a short note and a "Show the calendar" button; pressing it is their
  choice to load it.

  Free plan: Calendly's colours can't be changed (a paid feature), so the
  calendar is white, framed by our glass panel.

  With no Calendly link yet (SITE.contact.calendlyUrl is empty), it shows a
  short "booking opens soon" card instead.
*/
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import { useConsent } from "@/lib/consent";
import ui from "@/styles/ui.module.css";
import styles from "./Contact.module.css";

const SCRIPT = "https://assets.calendly.com/assets/external/widget.js";

type CalendlyApi = { initInlineWidget: (o: { url: string; parentElement: HTMLElement }) => void };
declare global {
  interface Window {
    Calendly?: CalendlyApi;
  }
}

/** Loads Calendly's script once, however many times it's asked for. */
let scriptPromise: Promise<void> | null = null;
function loadCalendly(): Promise<void> {
  if (window.Calendly) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null; // allow a retry later
      reject(new Error("Calendly failed to load"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** Her link plus our display options. */
function embedUrl(base: string) {
  const u = new URL(base);
  u.searchParams.set("hide_gdpr_banner", "1"); // the site has its own cookie banner
  return u.toString();
}

export default function Booking() {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"waiting" | "loading" | "ready" | "failed">("waiting");
  const url = SITE.contact.calendlyUrl;
  const consent = useConsent();
  const [asked, setAsked] = useState(false); // pressed "Show the calendar"
  const allowed = consent === "granted" || asked;

  useEffect(() => {
    const el = box.current;
    if (!el || !url || !allowed) return;
    let done = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || done) return;
        done = true;
        io.disconnect();
        setState("loading");
        loadCalendly()
          .then(() => {
            window.Calendly!.initInlineWidget({ url: embedUrl(url), parentElement: el });
            setState("ready");
          })
          .catch(() => setState("failed"));
      },
      { rootMargin: "600px 0px" }, // start a little before it's on screen
    );
    io.observe(el);
    return () => io.disconnect();
  }, [url, allowed]);

  if (!url) {
    return (
      <div className={styles.bookingSoon}>
        <p>{SITE.contact.bookingSoon}</p>
      </div>
    );
  }

  if (!allowed) {
    const gate = SITE.contact.calendarGate;
    return (
      <div className={styles.bookingSoon}>
        {/* "pending" = the first moment on the page, before the choice is read. */}
        {consent !== "pending" && (
          <>
            <p>{gate.text}</p>
            <button type="button" className={`${ui.btn} ${ui.btnLine} ${styles.gateBtn}`} onClick={() => setAsked(true)}>
              {gate.button}
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={styles.calendly} data-lenis-prevent data-state={state}>
      {/* Calendly draws its iframe in here. */}
      <div ref={box} className={styles.calendlyBox} />
      {state !== "ready" && (
        <p className={styles.calendlyStatus}>
          {state === "failed" ? (
            <>
              The calendar couldn&rsquo;t load. <a href={url} target="_blank" rel="noopener noreferrer">Open it on Calendly</a>
            </>
          ) : (
            "Loading the calendar…"
          )}
        </p>
      )}
    </div>
  );
}
