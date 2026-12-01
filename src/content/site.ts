/*
  site.ts: the words on the page, chapter by chapter.

  All copy comes from the client's handoff doc and prototype 07. It lives
  here, not inside the components, so that:
  - you can edit wording without touching layout code
  - the CMS can later replace this file with content Michelle edits herself
*/

export const SITE = {
  email: "michelle.v.leigh@gmail.com",

  hero: {
    eyebrow: "Film & VFX Production Consulting",
    headline: "Global Expertise. Creative Vision.",
    headlineGold: "Production Delivered.",
    body: "Boutique production consulting for studios, independent filmmakers, and production companies worldwide.",
    primary: "Explore Our Expertise",
    secondary: "Contact ML Productions",
    /** Small labels scattered over the torch-lit topography. */
    scanLabels: [
      { text: "LIDAR SCAN 0.4M GRID", left: "28%", top: "49%" },
      { text: "CAM A 35MM PREVIS", left: "72%", top: "42%" },
      { text: "KEY LIGHT 5600K", left: "18%", top: "26%" },
      { text: "VIRTUAL PRODUCTION VOLUME", left: "52%", top: "78%" },
    ],
  },

  services: {
    eyebrow: "Scene 02 Take 01",
    heading: "Production expertise. Global perspective.",
    cards: [
      {
        number: "01",
        title: "VFX Producing & Production Consulting",
        back: "Expert leadership. At any stage.",
        tags: "Producing / Rescue / Vendor consulting",
      },
      {
        number: "02",
        title: "Independent Film Producing & Financing",
        back: "Vision and production, together.",
        tags: "Development / Packaging / Financing",
      },
      {
        number: "03",
        title: "Global VFX Partnerships & Vendor Sourcing",
        back: "Studios and partners, worldwide.",
        tags: "Sourcing / US market / Negotiation",
      },
    ],
  },

  about: {
    eyebrow: "About ML Productions",
    name: "Michelle V. Leigh",
    role: "Founder & Principal",
    body: "Executive Producer, Film Producer, VFX Producer. Former Vice President, Sony Pictures Production Services.",
    /** Temporary 336px portrait. Shown at 280px max; don't enlarge. */
    portrait: { src: "/images/michelle-portrait.jpg", width: 336, height: 336 },
    values: [
      { big: "25+", small: "years in production" },
      { big: "4,000", small: "trained in 3D & 4K" },
      { big: "2011", small: "THR Next Gen" },
    ],
  },

  // Not shown right now: the pills became the floor of Contact, without their own panel.
  pills: {
    eyebrow: "Moving parts",
    heading: "Every part of the production, in play.",
    hintMouse: "Push them around.",
    hintTouch: "Tap to send them flying.",
  },

  split: {
    row1: ["Creative", "Vision"],
    row2: ["Production", "Delivered"],
    credit:
      "More than 25 years of studio-level production experience with an extensive international network across film, animation, and visual effects.",
  },

  productions: {
    eyebrow: "Productions & Experience",
    heading: "Selected Productions",
    note: "Contractual executive producing and consulting responsibilities are not represented as on-screen credits.",
  },

  ring: {
    eyebrow: "The work, in orbit",
    heading: "Frames from 25 years of production.",
    body: "Scroll faster to spin the reel.",
  },

  showcase: { hint: "Scroll to bend the picture" },

  collaborations: {
    heading: "Selected Studios & Collaborations",
    /** STAND-IN wordmarks. To be swapped for the supplied logo files. */
    names: ["Sony Pictures", "Lightstorm Entertainment", "Wētā Digital", "Rhythm & Hues", "Digital Domain"],
  },

  contact: {
    headline: "Let's make it",
    headlineGold: "together.",
    button: "Email ML Productions",
    note: "Available for domestic and international engagements.",
  },

  footer: "© 2026 ML PRODUCTIONS. BOUTIQUE FILM & VFX PRODUCTION CONSULTING.",
} as const;
