"use client";
/*
  Booking: Michelle's Calendly calendar, embedded inline in the Contact
  chapter, so visitors pick a time without leaving the site.

  Phones (up to 560px wide) get a "Choose a time" button instead, which
  opens Calendly's own full-screen pop-up (the user's call, 2026-12-18).
  Embedded on a phone, Calendly's page drew itself badly (half width,
  words broken) and swallowed every swipe, so the site couldn't scroll.
  The pop-up is Calendly's design for phones, and the page scrolls normally.
  Pressing the button is the visitor's choice to load Calendly, so it
  works before cookies are accepted (with the same cookie note as the gate).

  How it loads:
  - Calendly takes about 4 seconds to draw, so it loads in the background
    from the start of the visit: as soon as the page itself has finished
    loading, so it doesn't slow the opening (the user's call, 2026-12-17).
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
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CalendarBlank } from "@phosphor-icons/react";
import { SITE } from "@/content/site";
import { useConsent } from "@/lib/consent";
import ui from "@/styles/ui.module.css";
import styles from "./Contact.module.css";

const SCRIPT = "https://assets.calendly.com/assets/external/widget.js";
const POPUP_CSS = "https://assets.calendly.com/assets/external/widget.css"; // the pop-up's look; the inline calendar doesn't need it
const PHONE = "(max-width: 560px)";

type CalendlyApi = {
  initInlineWidget: (o: { url: string; parentElement: HTMLElement }) => void;
  initPopupWidget: (o: { url: string }) => void;
};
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

/** Loads the pop-up's stylesheet once. */
let cssPromise: Promise<void> | null = null;
function loadPopupCss(): Promise<void> {
  cssPromise ??= new Promise((resolve, reject) => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = POPUP_CSS;
    l.onload = () => resolve();
    l.onerror = () => {
      cssPromise = null; // allow a retry later
      reject(new Error("Calendly's styles failed to load"));
    };
    document.head.appendChild(l);
  });
  return cssPromise;
}

/** Her link plus our display options. */
function embedUrl(base: string) {
  const u = new URL(base);
  u.searchParams.set("hide_gdpr_banner", "1"); // the site has its own cookie banner
  return u.toString();
}

/** True on phone-width screens; follows rotation. False while the page is built on the server. */
function usePhone() {
  return useSyncExternalStore(
    (onChange) => {
      const m = matchMedia(PHONE);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => matchMedia(PHONE).matches,
    () => false,
  );
}

export default function Booking() {
  const box = useRef<HTMLDivElement>(null);
  // "waiting" covers both "not started" and "Calendly still drawing": the loading panel shows for both.
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");
  const url = SITE.contact.calendlyUrl;
  const consent = useConsent();
  const [asked, setAsked] = useState(false); // pressed "Show the calendar"
  const allowed = consent === "granted" || asked;
  const phone = usePhone();
  const [opening, setOpening] = useState(false); // phones: the pop-up is loading

  // Start loading in the background once the page itself has loaded.
  // Phones: only warm up the script and styles (if cookies were accepted), so the pop-up opens fast.
  useEffect(() => {
    const el = box.current;
    if (!url || !allowed) return;
    if (phone) {
      if (consent !== "granted") return;
      const warm = () => void Promise.all([loadCalendly(), loadPopupCss()]).catch(() => {});
      if (document.readyState === "complete") warm();
      else addEventListener("load", warm, { once: true });
      return () => removeEventListener("load", warm);
    }
    if (!el) return;
    let fallback: number | undefined;
    let cancelled = false; // the effect was cleaned up before the script arrived: don't draw twice
    const start = () => {
      loadCalendly()
        .then(() => {
          if (cancelled) return;
          window.Calendly!.initInlineWidget({ url: embedUrl(url), parentElement: el });
          // If Calendly's "drawn" message never comes (they could rename it), show the calendar anyway.
          fallback = window.setTimeout(() => setState((s) => (s === "waiting" ? "ready" : s)), 10_000);
        })
        .catch(() => setState("failed"));
    };
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      removeEventListener("load", start);
      clearTimeout(fallback);
    };
  }, [url, allowed, phone, consent]);

  // Calendly tells the page when it has drawn the calendar; only then do we reveal it.
  useEffect(() => {
    if (!url || !allowed) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://calendly.com") return;
      const name = (e.data as { event?: unknown } | null)?.event;
      if (typeof name !== "string") return;
      if (name.endsWith("_viewed")) setState((s) => (s === "waiting" ? "ready" : s));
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

  if (phone) {
    const open = () => {
      setOpening(true);
      Promise.all([loadCalendly(), loadPopupCss()])
        .then(() => window.Calendly!.initPopupWidget({ url: embedUrl(url) }))
        .catch(() => location.assign(url)) // Calendly's script didn't load: go to her Calendly page instead
        .finally(() => setOpening(false));
    };
    return (
      <div className={styles.bookPhone}>
        <button type="button" className={`${ui.btn} ${ui.btnGold} ${styles.bookBtn}`} onClick={open} disabled={opening}>
          <CalendarBlank weight="duotone" aria-hidden="true" />
          {opening ? SITE.contact.bookOpening : SITE.contact.bookButton}
        </button>
        {(consent === "denied" || consent === "unknown") && <p className={styles.bookNote}>{SITE.contact.calendarGate.text}</p>}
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
