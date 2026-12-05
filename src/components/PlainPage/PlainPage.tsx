/*
  PlainPage: the frame for the simple pages outside the main scroll
  (Privacy Policy, the 404 page).

  - A small top bar: the monogram and a "Back to the site" link.
  - The content on a frosted glass panel, so it reads clearly over the 3D
    world (which keeps running behind every page, from layout.tsx).
  - Clicking anywhere outside the panel, or pressing Esc, goes back to the
    site (BackToSite.tsx), like closing a pop-up. Both that and the link
    return the visitor to where they were, not the top.
  - data-world-backdrop tells the 3D world it's only a backdrop here, so
    hovering text doesn't make posters behind it react.

  A Server Component; only the small click-outside helper runs in the browser.
*/
import Image from "next/image";
import Link from "next/link";
import ui from "@/styles/ui.module.css";
import BackToSite, { BackLink } from "./BackToSite";
import styles from "./PlainPage.module.css";

export default function PlainPage({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return (
    <>
      <header className={styles.bar}>
        <Link href="/" className={styles.brand} aria-label="ML Productions home">
          <Image src="/images/ml-monogram.png" alt="" width={40} height={40} priority />
          <span>ML Productions</span>
        </Link>
        <BackLink className={styles.back}>← Back to the site</BackLink>
      </header>
      <BackToSite className={styles.main}>
        <div className={`${styles.panel} ${narrow ? styles.narrow : ""} ${ui.glass}`}>{children}</div>
      </BackToSite>
    </>
  );
}
