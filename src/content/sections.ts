/*
  sections.ts: the single source of truth for the site's structure.

  Two levels:
  - SECTIONS: the five addresses visitors can open (/, /services, ...),
    with the Google title and description for each. Names and copy come
    from the client's handoff doc.
  - CHAPTERS: the scroll chapters inside those sections, in order. A
    section can hold several chapters. Productions, for example, has the
    career posters, the split text, the carousel, the ring and more. Each chapter says which
    stretch of the 3D corridor the camera flies through while it's on
    screen.

  Everything else reads from here: the route (which addresses exist), the
  page titles, the address bar while scrolling, the camera flight, and
  later the dock buttons. To add, rename or reorder a section, edit this
  file only.
*/

export type SectionId = "home" | "services" | "about" | "productions" | "contact" | "faq";

export type Section = {
  id: SectionId;
  /** The address. "" means the homepage, "/". */
  slug: string;
  /** Short title. Becomes "<title> | ML Productions". Unused for home. */
  title: string;
  /** Meta description shown under the title in Google results. */
  description: string;
};

export const SECTIONS: readonly Section[] = [
  {
    id: "home",
    slug: "",
    title: "Film & VFX Production Consulting",
    description:
      "Boutique production consulting for studios, independent filmmakers, and production companies worldwide.",
  },
  {
    id: "services",
    slug: "services",
    title: "Services",
    description:
      "Specialized production and consulting services for studios, filmmakers, and visual effects companies worldwide.",
  },
  {
    id: "about",
    slug: "about",
    title: "About",
    description:
      "Michelle V. Leigh is a film and visual effects production executive with more than 25 years across major Hollywood studios, independent film, animation, and international production.",
  },
  {
    id: "productions",
    slug: "productions",
    title: "Productions & Experience",
    description:
      "Selected projects and professional experience across film, television, animation, and visual effects.",
  },
  {
    id: "contact",
    slug: "contact",
    title: "Contact",
    description:
      "For VFX producing, production consulting, independent film opportunities, and global VFX partnerships, contact ML Productions.",
  },
  {
    id: "faq",
    slug: "faq",
    title: "Frequently Asked Questions",
    description:
      "How Michelle V. Leigh works with studios, filmmakers and VFX companies: specialities, clients, business development, international work and how to start.",
  },
];

export type Chapter = {
  id: string;
  /** Which address this chapter belongs to. The address bar shows it while the chapter is on screen. */
  section: SectionId;
  /**
   * Camera depth at the start and end of the chapter, in 3D units.
   * The camera looks down the corridor towards negative numbers, so
   * flying forward means the number goes down.
   * Values copied from prototype 07's data-z attributes.
   */
  z: readonly [start: number, end: number];
  /**
   * Which colour floods the 3D world's background during this chapter:
   * "gold" (the default warm gold and violet), "warm" (sunset orange for
   * contact), or "card" (the colours of the poster selected in the carousel).
   */
  tint: "gold" | "warm" | "card";
  /**
   * The chapter the section's dock button and address go to, when it
   * isn't the section's first one. (Contact starts with the short
   * "working together" questions, but its button goes to the form.)
   */
  entry?: true;
  /**
   * "Reduce Motion" only: where in the chapter the camera holds still
   * (0 = start, 1 = end; the middle if not set). See CameraRig.tsx.
   */
  still?: number;
};

export const CHAPTERS: readonly Chapter[] = [
  { id: "hero", section: "home", z: [10, 3], tint: "gold" },
  { id: "services", section: "services", z: [3, -11], tint: "gold" },
  { id: "about", section: "about", z: [-11, -24], tint: "gold" },
  /*
    Career: the 21 floating career posters (World/Posters.tsx), straight
    after About. They sit between z -38 and -74, so they only start
    arriving once About has gone. Posters float out at the sides, so each
    leaves the frame about 6 units before the camera reaches it: the
    chapter ends at -68, just as the last one leaves, so there's no empty
    stretch before the split text.
  */
  { id: "career", section: "productions", z: [-24, -68], tint: "gold" },
  // Split text comes after the posters, so it never covers them.
  { id: "split", section: "productions", z: [-68, -96], tint: "gold" },
  /*
    Everything from here is 52 units deeper than in prototype 07, to make
    room for the posters (the Ring and Sun moved back to match).
  */
  { id: "coverflow", section: "productions", z: [-96, -100], tint: "card" },
  /*
    Ring (centre at z -126, front edge about -119): the first ~40% of this
    chapter is the approach, with the whole ring in view (26 down to 14
    units away); then the camera flies through it.
  */
  { id: "ring", section: "productions", z: [-100, -128], tint: "card", still: 0.25 }, // the whole ring in view
  // The liquid video showcase (-128 to -132) was removed: no footage to show yet. It's in git history if needed.
  { id: "collaborations", section: "productions", z: [-128, -140], tint: "gold" },
  // The 4 "how we'd work together" questions, just before the contact form.
  { id: "faqHow", section: "contact", z: [-140, -142], tint: "warm" },
  { id: "contact", section: "contact", z: [-142, -149], tint: "warm", entry: true },
  // All 7 questions, after Contact (/faq). The camera barely moves.
  { id: "faq", section: "faq", z: [-149, -151], tint: "warm" },
];

/** The chapter a section's button and address go to: its "entry" chapter, or else its first. */
export function entryChapter(id: SectionId): Chapter | undefined {
  return CHAPTERS.find((c) => c.section === id && c.entry) ?? CHAPTERS.find((c) => c.section === id);
}

/* ---------- small helpers used by the route and the address bar ---------- */

/** "/" for home, "/services" for the others. */
export function pathOf(section: Section): string {
  return `/${section.slug}`;
}

/** The full browser-tab title, the same on a fresh load and while scrolling. */
export function fullTitle(section: Section): string {
  return section.id === "home"
    ? "ML Productions | Film & VFX Production Consulting"
    : `${section.title} | ML Productions`;
}

/** Finds a section by its id. */
export function sectionById(id: SectionId): Section {
  // The ! tells TypeScript "this can't be missing": every SectionId has an entry above.
  return SECTIONS.find((s) => s.id === id)!;
}

/**
 * Turns the route's URL pieces into a section.
 * "/" arrives as undefined or [], "/about" as ["about"].
 * Returns undefined for anything else, which becomes a 404.
 */
export function sectionFromSlug(slug: string[] | undefined): Section | undefined {
  if (!slug || slug.length === 0) return sectionById("home");
  if (slug.length > 1) return undefined; // e.g. /about/extra is not a real address
  return SECTIONS.find((s) => s.slug === slug[0] && s.slug !== "");
}
