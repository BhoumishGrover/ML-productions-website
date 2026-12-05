"use client";
/*
  Analytics: Google Analytics 4, loaded ONLY after the visitor accepts
  cookies (Google calls this "basic" Consent Mode). Before that, nothing
  from Google is downloaded and no request goes to Google at all.

  - The measurement ID ("G-…") comes from the NEXT_PUBLIC_GA_ID setting.
    No ID (as now, before her Analytics account exists) = nothing loads.
  - Advertising features are switched off (ad_* = denied): her spec only
    asks for visitor statistics.
  - If the visitor later changes their mind and rejects, we tell Google
    to stop storing anything and delete its cookies (_ga, _ga_…).

  next/script remembers which scripts it has already run, so accepting,
  rejecting and accepting again never loads Google's script twice.
*/
import { useEffect } from "react";
import Script from "next/script";
import { useConsent } from "@/lib/consent";

// Only a real-looking ID is used, since it's written into a script below.
const RAW_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
const GA_ID = /^G-[A-Z0-9]+$/.test(RAW_ID) ? RAW_ID : null;

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Gtag;
  }
}

/** Deletes Google Analytics cookies on this domain and its parent domains. */
function clearGaCookies() {
  const names = document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((n) => n === "_ga" || n.startsWith("_ga_"));
  const parts = location.hostname.split(".");
  const domains = parts.map((_, i) => parts.slice(i).join(".")); // a.b.com, b.com, com
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; path=/`;
    for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${d}`;
  }
}

export default function Analytics() {
  const consent = useConsent();

  // Changing your mind after Google's script has already loaded.
  useEffect(() => {
    if (!window.gtag) return;
    if (consent === "granted") window.gtag("consent", "update", { analytics_storage: "granted" });
    if (consent === "denied") {
      window.gtag("consent", "update", { analytics_storage: "denied" });
      clearGaCookies();
    }
  }, [consent]);

  if (!GA_ID || consent !== "granted") return null;

  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('consent', 'default', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
          });
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
      <Script id="ga-lib" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
    </>
  );
}
