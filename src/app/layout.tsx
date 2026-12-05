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
import { Unbounded, Manrope, JetBrains_Mono } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll/SmoothScroll";
import WorldLoader from "@/components/World/WorldLoader";
import Dust from "@/components/Dust/Dust";
import dust from "@/components/Dust/Dust.module.css";
import CookieBanner from "@/components/Consent/CookieBanner";
import Analytics from "@/components/Consent/Analytics";
import "./globals.css";

/*
  Fonts: next/font downloads these at build time and serves them from her
  own domain. Visitors' browsers never contact Google, which is faster and
  better for privacy. All three are variable fonts, so one file covers
  every weight.

  "variable" names the CSS variable each font is exposed as. globals.css
  turns them into the --display, --sans and --mono tokens.
*/
const display = Unbounded({ subsets: ["latin"], variable: "--font-display" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

/*
  Metadata becomes the <title> and <meta> tags Google and social apps read.
  The description comes from the client's handoff doc.
  "template" means a page that sets its own title, such as the Privacy
  page later, shows as "Privacy | ML Productions".
*/
export const metadata: Metadata = {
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
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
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
