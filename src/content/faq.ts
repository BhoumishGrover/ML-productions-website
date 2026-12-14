/*
  faq.ts: Michelle's frequently asked questions ("Working Together"),
  first written word for word from her "For Bhoumish" document
  (2026-12-02); now edited by her in Sanity ("FAQ" in the Studio) and read
  from the snapshot scripts/fetch-content.ts makes (cms.json).

  They appear in three places (the user's call, 2026-12-05):
  - "who": the 3 about her, inside the About chapter
  - "how": the 4 about working together, just before Contact
  - all 7 in the FAQ chapter after Contact (/faq), which also tells
    search engines and AI assistants about them (structured data)
*/

import CMS from "./cms.json";

export type FaqItem = { q: string; a: string; group: "who" | "how" };

export const FAQ = CMS.faq as readonly FaqItem[];
