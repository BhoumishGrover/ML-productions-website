/*
  [[...section]]/page.tsx: ONE route file that serves all five addresses.

  The folder name is Next.js syntax:
  - [section]       → a "dynamic" piece of the address, passed to us as a value
  - [...section]    → "catch-all": it can hold several pieces (/a/b/c)
  - [[...section]]  → "optional": it also matches the bare "/"

  So this file receives:
    "/"             → section: undefined
    "/about"        → section: ["about"]
    "/about/extra"  → section: ["about", "extra"]   (rejected → 404)

  Folders with fixed names, like /privacy later, always take priority
  over this one, so it never swallows them.
*/
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SECTIONS, sectionFromSlug, fullTitle } from "@/content/sections";
import Chapters from "@/components/Chapters/Chapters";
import Chrome from "@/components/Chrome/Chrome";
import SectionAddressSync from "@/components/SectionAddressSync/SectionAddressSync";
import { SITE } from "@/content/site";

/*
  Company details for Google (leftovers I5), as hidden "structured data".
  Helps Google tie the name, logo and LinkedIn to this site, e.g. for the
  logo beside search results. Google wants it on the home page; every
  address here is the home page. Later additions (founding year,
  Instagram, a company LinkedIn page…) go in this object: sameAs is the
  list of her official profiles. Logo: a stable copy of the site icon
  (Google: at least 112×112px, looks right on white).
*/
const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ML Productions",
  url: SITE.url,
  logo: `${SITE.url}/images/logo.png`,
  email: SITE.email,
  telephone: SITE.phones[0]?.display,
  contactPoint: SITE.phones.map((p) => ({ "@type": "ContactPoint", telephone: p.display, email: SITE.email, contactType: "customer service" })),
  founder: { "@type": "Person", name: SITE.about.name },
  sameAs: [SITE.linkedin],
};

/*
  The full list of addresses this route accepts. Next.js pre-builds each
  one into a static HTML page at build time, so they load instantly and
  Google can read them.
*/
export function generateStaticParams() {
  return SECTIONS.map((s) => ({ section: s.slug ? [s.slug] : [] }));
}

/* Anything NOT in the list above (like /banana) gets the 404 page. */
export const dynamicParams = false;

/*
  Each address gets its own browser-tab title and Google description.
  "absolute" means: use this exact title and skip the layout's template,
  because fullTitle() already adds " | ML Productions".
*/
export async function generateMetadata(
  props: PageProps<"/[[...section]]">,
): Promise<Metadata> {
  const { section: slug } = await props.params;
  const section = sectionFromSlug(slug);
  if (!section) return {};
  return {
    title: { absolute: fullTitle(section) },
    description: section.description,
    // All six addresses show the same page, so Google is told "/" is the main one (2026-12-17).
    alternates: { canonical: "/" },
  };
}

export default async function Page(props: PageProps<"/[[...section]]">) {
  // In Next.js 16, params arrive as a Promise, so we wait for them.
  const { section: slug } = await props.params;
  const section = sectionFromSlug(slug);
  if (!section) notFound(); // safety net; dynamicParams already blocks unknown ones

  const startsOnHome = section.id === "home";

  return (
    <>
      {/* Top bar and dock. */}
      <Chrome startsOnHome={startsOnHome} />
      {/* The same chapters for every address. */}
      <Chapters startsOnHome={startsOnHome} />
      {/* Company details for Google; "<" is escaped so text can never end the script early. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION).replace(/</g, "\\u003c") }}
      />
      {/* Jumps to the right section on load, and keeps the address bar in step. */}
      <SectionAddressSync start={section.id} />
    </>
  );
}
