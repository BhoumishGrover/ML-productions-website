"use client";
/*
  "Cookie settings": a footer link that reopens the cookie banner, so a
  visitor can change their choice at any time (a CNIL requirement).
  It's a <button> because it doesn't go anywhere; it only opens the banner.
*/
import { openCookieSettings } from "@/lib/consent";
import { SITE } from "@/content/site";
import styles from "./CookieBanner.module.css";

export default function CookieSettingsLink() {
  return (
    <button type="button" className={styles.settings} onClick={openCookieSettings}>
      {SITE.cookies.settings}
    </button>
  );
}
