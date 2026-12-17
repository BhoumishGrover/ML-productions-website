/*
  layout.tsx: the root layout, the outer frame around every page.

  Everything on the site renders inside {children} below. Anything placed
  here (fonts, smooth scroll and, later, the 3D canvas) stays alive while
  visitors move between /, /services, /about and so on.

  This file is a Server Component (no "use client"), so it runs on the
  server and sends finished HTML. SmoothScroll inside it is a Client
  Component, and that boundary is fine: server components can render
  client ones.
*/
import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll/SmoothScroll";
import WorldLoader from "@/components/World/WorldLoader";
import Dust from "@/components/Dust/Dust";
import dust from "@/components/Dust/Dust.module.css";
import CookieBanner from "@/components/Consent/CookieBanner";
import Analytics from "@/components/Consent/Analytics";
import { SITE } from "@/content/site";
import "./globals.css";

/*
  Font: Archivo everywhere (headings, text and labels), the user's pick
  from the font comparison (2026-12-05, leftovers A9). It's a sturdy,
  very readable sans with open letter shapes, good for older visitors.

  next/font downloads it at build time and serves it from her own domain.
  Visitors' browsers never contact Google, which is faster and better for
  privacy. It's a variable font, so one file covers every weight.
  "variable" names the CSS variable; globals.css turns it into the
  --display, --sans and --mono tokens.
*/
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

/*
  Metadata becomes the <title> and <meta> tags Google and social apps read.
  The description comes from the client's handoff doc.
  "template" means a page that sets its own title, such as the Privacy
  page later, shows as "Privacy | ML Productions".
*/
export const metadata: Metadata = {
  // The site's own address, so the share image and canonical links point at the live domain.
  metadataBase: new URL(SITE.url),
  title: {
    default: "ML Productions | Film & VFX Production Consulting",
    template: "%s | ML Productions",
  },
  description:
    "Boutique production consulting for studios, independent filmmakers, and production companies worldwide.",
};

/* Colours the phone's browser bar to match the page background. */
export const viewport: Viewport = {
  themeColor: "#07080b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        {/* A soft gold glow, visible until the 3D world has loaded. */}
        <div className={dust.fallback} aria-hidden="true" />
        <SmoothScroll>
          {/* The persistent 3D world, fixed behind everything. Lives here so it never restarts. */}
          <WorldLoader />
          {/* Gold dust the cursor pushes around, between the world and the page. */}
          <Dust />
          {children}
        </SmoothScroll>
        {/* Asks about cookies on a first visit. Google Analytics loads only after Accept. */}
        <CookieBanner />
        <Analytics />
      </body>
    </html>
  );
}
