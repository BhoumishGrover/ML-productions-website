"use client";
/*
  Booking: Michelle's Calendly calendar, embedded inline in the Contact
  chapter, so visitors pick a time without leaving the site.

  How it loads:
  - Calendly's script (widget.js) and the calendar are heavy, and take a
    few seconds. So loading starts in the background once the visitor has
    scrolled halfway down the site (most who get that far reach Contact),
    or when the panel nears the screen, whichever comes first (2026-12-17).
  - Then we load the script once and ask it to draw the calendar into our
    box (Calendly.initInlineWidget). The calendar itself is an <iframe>,
    a page from calendly.com shown inside ours.
  - Until Calendly says it has drawn the page (a "calendly.…_viewed"
    message), our own dark "Loading the calendar…" panel stays on top, so
    visitors never see a blank white box. Then the calendar fades in.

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
  // "waiting" covers both "not started" and "Calendly still drawing": the loading panel shows for both.
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");
  const url = SITE.contact.calendlyUrl;
  const consent = useConsent();
  const [asked, setAsked] = useState(false); // pressed "Show the calendar"
  const allowed = consent === "granted" || asked;

  // Start loading halfway down the site, or when the panel nears the screen.
  useEffect(() => {
    const el = box.current;
    if (!el || !url || !allowed) return;
    let started = false;
    let fallback: number | undefined;
    const start = () => {
      if (started) return;
      started = true;
      io.disconnect();
      removeEventListener("scroll", halfway);
      loadCalendly()
        .then(() => {
          window.Calendly!.initInlineWidget({ url: embedUrl(url), parentElement: el });
          // If Calendly's "drawn" message never comes (they could rename it), show the calendar anyway.
          fallback = window.setTimeout(() => setState((s) => (s === "waiting" ? "ready" : s)), 10_000);
        })
        .catch(() => setState("failed"));
    };
    const halfway = () => {
      if (scrollY >= (document.documentElement.scrollHeight - innerHeight) / 2) start();
    };
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && start(), { rootMargin: "600px 0px" });
    io.observe(el);
    addEventListener("scroll", halfway, { passive: true });
    halfway(); // e.g. arriving straight on /contact
    return () => {
      io.disconnect();
      removeEventListener("scroll", halfway);
      clearTimeout(fallback);
    };
  }, [url, allowed]);

  // Calendly tells the page when it has drawn the calendar; only then do we reveal it.
  useEffect(() => {
    if (!url || !allowed) return;
    const onMessage = (e: MessageEvent) => {
      const name = (e.data as { event?: unknown } | null)?.event;
      if (e.origin === "https://calendly.com" && typeof name === "string" && name.endsWith("_viewed")) {
        setState((s) => (s === "waiting" ? "ready" : s));
      }
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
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
