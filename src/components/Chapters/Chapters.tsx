/*
  Chapters: the HTML layer that scrolls over the 3D world, in order.

  This is a Server Component. Most chapters inside are Client Components
  (they animate), which is fine: a server component can render client ones.

  Every chapter's root element carries data-chapter="<id>", matching
  src/content/sections.ts. That's how the camera flight and the address
  bar know where each chapter is.
*/
import Link from "next/link";
import CookieSettingsLink from "@/components/Consent/CookieSettingsLink";
import Leader from "./Leader";
import Hero from "./Hero";
import Services from "./Services";
import About from "./About";
import Split from "./Split";
import Career from "./Career";
import Coverflow from "./Coverflow";
import RingIntro from "./RingIntro";
import Collaborations from "./Collaborations";
import Contact from "./Contact";
import FaqChapter from "./FaqChapter";
import { SITE } from "@/content/site";
import styles from "./Chapters.module.css";

export default function Chapters({ startsOnHome }: { startsOnHome: boolean }) {
  return (
    <>
      <Leader startsOnHome={startsOnHome} />
      <main className={styles.main}>
        <Hero startsOnHome={startsOnHome} />
        <Services />
        <About />
        <Career />
        <Split />
        <Coverflow />
        <RingIntro />
        <Collaborations />
        <FaqChapter which="how" />
        <Contact />
        <FaqChapter which="all" />
        <footer className={styles.footer}>
          {SITE.footer} · <Link href="/privacy">Privacy</Link> · <CookieSettingsLink />
        </footer>
      </main>
    </>
  );
}
