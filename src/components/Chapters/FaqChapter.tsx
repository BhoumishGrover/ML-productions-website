"use client";
/*
  FaqChapter: a chapter of Michelle's questions (content/faq.ts). Used twice:
  - "how": the 4 about working together, just before Contact, as scenes
    on a screenplay page (cream paper, brass fasteners, "FADE IN:", "CUT
    TO: THE CONTACT FORM"). On wide screens an intro on the left stays in
    view while the page sits on the right; phones stack them.
  - "all": all 7, after Contact (/faq), as "In conversation with
    Michelle" (components/Faq/FaqConversation.tsx), plus structured data
    for search engines and AI assistants.
*/
import Link from "next/link";
import { ArrowDown } from "@phosphor-icons/react";
import Faq, { FaqStructuredData } from "@/components/Faq/Faq";
import FaqConversation from "@/components/Faq/FaqConversation";
import { FAQ } from "@/content/faq";
import { SITE } from "@/content/site";
import { useScrollToSection } from "@/lib/useScrollToSection";
import ui from "@/styles/ui.module.css";
import styles from "./FaqChapter.module.css";

export default function FaqChapter({ which }: { which: "how" | "all" }) {
  const copy = SITE.faq;
  const go = useScrollToSection();
  const how = which === "how";
  const items = how ? FAQ.filter((f) => f.group === "how") : FAQ;

  if (!how) {
    return (
      <section data-chapter="faq" className={styles.faqAll}>
        <FaqConversation
          intro={
            <div className={styles.introAll}>
              <p className={ui.mono}>{copy.fullEyebrow}</p>
              <h2>{copy.fullHeading}</h2>
              <p className={styles.note}>{copy.fullNote}</p>
            </div>
          }
        />
        <FaqStructuredData items={FAQ} />
      </section>
    );
  }

  return (
    <section data-chapter="faqHow" className={styles.faq}>
      <div className={styles.intro}>
        <p className={ui.mono}>{copy.howEyebrow}</p>
        <h2>{copy.howHeading}</h2>
        <p className={styles.note}>{copy.howNote}</p>
        <Link href="/contact" onClick={go("contact")} className={`${ui.btn} ${ui.btnLine} ${styles.toForm}`}>
          {copy.howLink}
          <ArrowDown weight="light" aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.paper} data-interactive>
        <i className={`${styles.brad} ${styles.bradTop}`} aria-hidden="true" />
        <i className={`${styles.brad} ${styles.bradBottom}`} aria-hidden="true" />
        <div className={styles.pageHead} aria-hidden="true">
          <span>FADE IN:</span>
          <span>1.</span>
        </div>
        <p className={styles.scriptTitle} aria-hidden="true">
          {copy.scriptTitle}
        </p>
        <Faq items={items} look="script" slugs={copy.scriptSlugs} speaker={copy.scriptSpeaker} />
        <Link href="/contact" onClick={go("contact")} className={styles.cut}>
          {copy.scriptCut}
          <ArrowDown weight="bold" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
