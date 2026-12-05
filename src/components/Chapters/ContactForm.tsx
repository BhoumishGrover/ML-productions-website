"use client";
/*
  ContactForm: "Send a message" in the Contact chapter.

  Fields (Michelle's list, with Subject as a dropdown): Name, Email,
  Company (optional), What's it about? (her three services + Something
  else), Message. Text lives in content/site.ts (SITE.form).

  Spam protection, invisible to people:
  - A honeypot: a hidden "website" field. People never see it; bots fill it.
  - Cloudflare Turnstile: checks in the background that a person is using
    the page. It only shows a box in the rare case it isn't sure
    (appearance: "interaction-only"). Its script loads when the form is
    about to scroll into view. It's strictly necessary (spam protection),
    so it doesn't wait for cookie consent.

  Sending: the form posts to /api/contact (src/app/api/contact/route.ts),
  which checks everything again and emails Michelle. The panel then shows
  "sent", or an error with her email address as a fallback.

  Without a Turnstile site key (NEXT_PUBLIC_TURNSTILE_SITE_KEY) the check
  is skipped, which is only allowed while building locally.
*/
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import ui from "@/styles/ui.module.css";
import styles from "./Contact.module.css";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const TURNSTILE = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (el: HTMLElement, o: Record<string, unknown>) => string;
  reset: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Loads Cloudflare's Turnstile script once. */
let scriptPromise: Promise<void> | null = null;
function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = TURNSTILE;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const copy = SITE.form;
  const widgetBox = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  // Turnstile: load and draw it when the form is about to come on screen.
  useEffect(() => {
    const el = widgetBox.current;
    if (!SITE_KEY || !el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        loadTurnstile()
          .then(() => {
            if (widgetId.current) return;
            widgetId.current = window.turnstile!.render(el, {
              sitekey: SITE_KEY,
              theme: "dark",
              appearance: "interaction-only",
              callback: (t: string) => (token.current = t),
              "expired-callback": () => (token.current = ""),
              "error-callback": () => (token.current = ""),
            });
          })
          .catch(() => {
            // If it can't load, sending will fail with a clear message and the email fallback.
          });
      },
      { rootMargin: "600px 0px" },
    );
    // Watch the whole form: the empty Turnstile box is hidden, and a hidden
    // element never counts as "on screen".
    io.observe(el.parentElement ?? el);
    return () => io.disconnect();
  }, [status]); // re-attach after "Send another" brings the form back

  /** Waits (up to ~8 s) for Turnstile's answer, in case Send is pressed very quickly. */
  async function getToken() {
    if (!SITE_KEY) return "";
    for (let i = 0; i < 40 && !token.current; i++) await new Promise((r) => setTimeout(r, 200));
    return token.current;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, token: await getToken() }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !out.ok) throw new Error(out.error || "");
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "");
      setStatus("error");
    } finally {
      // A Turnstile answer works once, so ask for a fresh one.
      token.current = "";
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
    }
  }

  if (status === "sent") {
    return (
      <div className={styles.sent} role="status">
        <p>{copy.sent}</p>
        <button
          type="button"
          className={`${ui.btn} ${ui.btnLine} ${styles.gateBtn}`}
          onClick={() => {
            widgetId.current = null; // the form (and its Turnstile box) is drawn again
            setStatus("idle");
          }}
        >
          {copy.sentAgain}
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>{copy.name}</span>
          <input name="name" type="text" required maxLength={100} autoComplete="name" />
        </label>
        <label className={styles.field}>
          <span>{copy.email}</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" inputMode="email" />
        </label>
      </div>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>
            {copy.company} <em>({copy.optional})</em>
          </span>
          <input name="company" type="text" maxLength={120} autoComplete="organization" />
        </label>
        <label className={styles.field}>
          <span>{copy.subject}</span>
          <select name="subject" required defaultValue="">
            <option value="" disabled>
              {copy.subjectPlaceholder}
            </option>
            {copy.subjects.map((s) => (
              <option key={s.tag} value={s.label}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={styles.field}>
        <span>{copy.message}</span>
        <textarea name="message" required minLength={2} maxLength={5000} rows={5} placeholder={copy.messagePlaceholder} />
      </label>

      {/* Honeypot: hidden from people and screen readers, so only bots fill it in. */}
      <div className={styles.trap} aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {/* Turnstile draws here; usually it stays invisible. */}
      <div ref={widgetBox} className={styles.turnstile} />

      {status === "error" && (
        <p className={styles.formError} role="alert">
          {error && `${error} `}
          {copy.failed} <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
        </p>
      )}

      <button type="submit" className={`${ui.btn} ${ui.btnGold} ${styles.send}`} disabled={status === "sending"}>
        {status === "sending" ? copy.sending : copy.send}
      </button>
    </form>
  );
}
