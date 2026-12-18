"use client";
/*
  ContactForm: "Send a message" in the Contact chapter.

  Fields (Michelle's list, with Subject as a dropdown): Name, Email,
  Company (optional), What's it about? (her three services + Something
  else), Message. Choosing "Something else" swaps the dropdown for a text
  box, so they can type their own subject. Text lives in content/site.ts
  (SITE.form).

  Spam protection, invisible to people:
  - A honeypot: a hidden "website" field. People never see it; bots fill it.
  - Cloudflare Turnstile: checks in the background that a person is using
    the page. It only shows a box in the rare case it isn't sure
    (appearance: "interaction-only"). Its script loads when the form is
    about to scroll into view. It's strictly necessary (spam protection),
    so it doesn't wait for cookie consent.

  Checking: on Send, every field is checked with the same rules the server
  uses (lib/contactRules.ts). A wrong or empty field gets a red border and
  a short message under it ("Please enter your name."), and the cursor
  jumps to the first one. The message clears as soon as they type there.
  If the server still refuses a field, it's marked the same way.

  Sending: the form posts to /api/contact (src/app/api/contact/route.ts),
  which checks everything again and emails Michelle. The panel then shows
  "sent", or an error with her email address as a fallback.

  Without a Turnstile site key (NEXT_PUBLIC_TURNSTILE_SITE_KEY) the check
  is skipped, which is only allowed while building locally.
*/
import { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";
import { SITE } from "@/content/site";
import { OTHER, checkFields, type FieldErrors, type FieldName } from "@/lib/contactRules";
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
const ORDER: FieldName[] = ["name", "email", "subject", "topic", "message"];

/** The red message under a field. */
function FieldError({ name, errors }: { name: FieldName; errors: FieldErrors }) {
  return errors[name] ? (
    <span id={`${name}-error`} className={styles.fieldError}>
      {errors[name]}
    </span>
  ) : null;
}

export default function ContactForm() {
  const copy = SITE.form;
  const next = SITE.contact.next;
  const widgetBox = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [ownSubject, setOwnSubject] = useState(false); // "Something else" picked
  const [errors, setErrors] = useState<FieldErrors>({});
  const form = useRef<HTMLFormElement>(null);

  /** Props that mark a field as wrong, for the eye (red) and for screen readers. */
  const invalid = (name: FieldName) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};
  const fieldClass = (name: FieldName) => `${styles.field} ${errors[name] ? styles.invalid : ""}`;

  /** Removes one field's message. */
  const clearError = (name: FieldName) =>
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });

  /** Shows the errors and puts the cursor in the first wrong field. */
  function showErrors(wrong: FieldErrors) {
    setErrors(wrong);
    const first = ORDER.find((n) => wrong[n]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]:not([type=hidden])`)?.focus();
  }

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
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const text = (n: string) => String(data[n] ?? "").trim();
    const wrong = checkFields({
      name: text("name"),
      email: text("email"),
      subject: text("subject"),
      topic: text("topic"),
      message: text("message"),
    });
    if (Object.keys(wrong).length) return showErrors(wrong);
    setErrors({});
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, token: await getToken() }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: FieldErrors };
      if (out.fields && Object.keys(out.fields).length) {
        setStatus("idle");
        return showErrors(out.fields);
      }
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
            setOwnSubject(false);
            setErrors({});
            setStatus("idle");
          }}
        >
          {copy.sentAgain}
        </button>
      </div>
    );
  }

  return (
    <form
      ref={form}
      className={styles.form}
      onSubmit={onSubmit}
      noValidate // the browser's own bubbles are replaced by the red messages below
      onInput={(e) => {
        // Typing in a marked field clears its message.
        const name = (e.target as HTMLInputElement).name as FieldName;
        if (errors[name]) clearError(name);
      }}
    >
      <div className={styles.row}>
        <label className={fieldClass("name")}>
          <span>{copy.name}</span>
          <input name="name" type="text" required maxLength={100} autoComplete="name" {...invalid("name")} />
          <FieldError name="name" errors={errors} />
        </label>
        <label className={fieldClass("email")}>
          <span>{copy.email}</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" inputMode="email" {...invalid("email")} />
          <FieldError name="email" errors={errors} />
        </label>
      </div>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>
            {copy.company} <em>({copy.optional})</em>
          </span>
          <input name="company" type="text" maxLength={120} autoComplete="organization" />
        </label>
        {ownSubject ? (
          <div className={fieldClass("topic")}>
            <label htmlFor="topic">
              <span>{copy.subject}</span>
            </label>
            <div className={styles.ownSubject}>
              <input type="hidden" name="subject" value={OTHER} />
              <input
                id="topic"
                name="topic"
                type="text"
                required
                maxLength={120}
                placeholder={copy.topicPlaceholder}
                autoFocus
                {...invalid("topic")}
              />
              <button
                type="button"
                aria-label={copy.topicBack}
                title={copy.topicBack}
                onClick={() => {
                  setOwnSubject(false);
                  clearError("topic");
                }}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <FieldError name="topic" errors={errors} />
          </div>
        ) : (
          <label className={fieldClass("subject")}>
            <span>{copy.subject}</span>
            <select
              name="subject"
              required
              defaultValue=""
              onChange={(e) => setOwnSubject(e.target.value === OTHER)}
              {...invalid("subject")}
            >
              <option value="" disabled>
                {copy.subjectPlaceholder}
              </option>
              {copy.subjects.map((s) => (
                <option key={s.tag} value={s.label}>
                  {s.label}
                </option>
              ))}
            </select>
            <FieldError name="subject" errors={errors} />
          </label>
        )}
      </div>
      <label className={fieldClass("message")}>
        <span>{copy.message}</span>
        <textarea
          name="message"
          required
          minLength={2}
          maxLength={5000}
          rows={5}
          placeholder={copy.messagePlaceholder}
          {...invalid("message")}
        />
        <FieldError name="message" errors={errors} />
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

      {Object.keys(errors).length > 0 && (
        <p className={styles.formError} role="alert">
          {copy.errors.summary}
        </p>
      )}

      {status === "error" && (
        <p className={styles.formError} role="alert">
          {error && `${error} `}
          {copy.failed} <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
        </p>
      )}

      <button type="submit" className={`${ui.btn} ${ui.btnGold} ${styles.send}`} disabled={status === "sending"}>
        {status === "sending" ? copy.sending : copy.send}
      </button>

      {/* What happens next: numbered steps from Sanity, so visitors know what to expect before sending. */}
      {next.steps.length > 0 && (
        <div className={styles.next}>
          <p>{next.heading}</p>
          <ol>
            {next.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </form>
  );
}
