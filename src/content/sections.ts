/*
  sections.ts: the single source of truth for the site's structure.

  Two levels:
  - SECTIONS: the five addresses visitors can open (/, /services, ...),
    with the Google title and description for each. Names and copy come
    from the client's handoff doc.
  - CHAPTERS: the scroll chapters inside those sections, in order. A
    section can hold several chapters. About, for example, has the bio
    and the split-text moment. Each chapter says which
    stretch of the 3D corridor the camera flies through while it's on
    screen.

  Everything else reads from here: the route (which addresses exist), the
  page titles, the address bar while scrolling, the camera flight, and
  later the dock buttons. To add, rename or reorder a section, edit this
  file only.
*/

export type SectionId = "home" | "services" | "about" | "productions" | "contact";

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
   * contact), or "card" (the colours of the film selected in the coverflow).
   */
  tint: "gold" | "warm" | "card";
};

export const CHAPTERS: readonly Chapter[] = [
  { id: "hero", section: "home", z: [10, 3], tint: "gold" },
  { id: "services", section: "services", z: [3, -11], tint: "gold" },
  { id: "about", section: "about", z: [-11, -24], tint: "gold" },
  { id: "split", section: "about", z: [-24, -44], tint: "gold" },
  { id: "coverflow", section: "productions", z: [-44, -50], tint: "card" },
  { id: "ring", section: "productions", z: [-50, -80], tint: "card" },
  { id: "showcase", section: "productions", z: [-80, -80], tint: "card" },
  { id: "collaborations", section: "productions", z: [-80, -88], tint: "gold" },
  { id: "contact", section: "contact", z: [-88, -97], tint: "warm" },
];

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
