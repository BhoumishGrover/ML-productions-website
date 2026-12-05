"use client";
/*
  CookieBanner: the small glass card that asks about cookies on a first
  visit, and again when "Cookie settings" in the footer is pressed.

  - Accept and Reject sit side by side with the same size and style, as
    the CNIL requires (refusing must be as easy as accepting).
  - No "X" to close it without choosing: an unanswered banner would mean
    asking again on every page.
  - It sits bottom right, clear of the dock, and doesn't block the page: the
    site works normally while it's showing.
  - Text is in content/site.ts (SITE.cookies).
*/
import Link from "next/link";
import { Cookie } from "@phosphor-icons/react";
import { setConsent, useBannerOpen } from "@/lib/consent";
import { SITE } from "@/content/site";
import ui from "@/styles/ui.module.css";
import styles from "./CookieBanner.module.css";

export default function CookieBanner() {
  const open = useBannerOpen();
  if (!open) return null;
  const copy = SITE.cookies;

  return (
    <section className={`${styles.banner} ${ui.glass}`} aria-label="Cookie choice" data-lenis-prevent data-interactive>
      <p className={styles.title}>
        <Cookie aria-hidden="true" weight="duotone" /> {copy.title}
      </p>
      <p className={styles.text}>
        {copy.text} <Link href="/privacy#cookies">{copy.more}</Link>
      </p>
      <div className={styles.buttons}>
        <button type="button" className={`${ui.btn} ${ui.btnLine} ${styles.btn}`} onClick={() => setConsent("denied")}>
          {copy.reject}
        </button>
        <button type="button" className={`${ui.btn} ${ui.btnLine} ${styles.btn}`} onClick={() => setConsent("granted")}>
          {copy.accept}
        </button>
      </div>
    </section>
  );
}
