/*
  site.ts: the words on the page, chapter by chapter.

  All copy comes from the client's handoff doc and prototype 07. It lives
  here, not inside the components, so that:
  - you can edit wording without touching layout code
  - the CMS can later replace this file with content Michelle edits herself
*/

/** Path of a studio logo's web copy. */
const L = (file: string) => `/media/logos/${file}`;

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
    /** Approved upscaled portrait (no higher-res original exists). Shown at 280px max, cropped square. */
    portrait: { src: "/media/portrait/michelle-v-leigh.webp", width: 1304, height: 1564 },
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

  career: {
    eyebrow: "Productions & Experience",
    heading: "Studio & Production Career",
    hintMouse: "Hover a poster for its title.",
    hintTouch: "Tap a poster for its title.",
  },

  productions: {
    eyebrow: "Productions & Experience",
    heading: "ML Productions: VFX Partnerships",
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
    /** Next to the split-flap counter (which shows how many studios there are). */
    countLabel: "Studios & partners",
    /*
      The 24 studios and companies from Michelle's Drive, shown on the
      split-flap board. Order: major studios first, then production
      companies, then VFX houses.
      Logos keep their own colours. `light: true` = the logo is black or
      dark, so its tile is cream instead of dark (otherwise it would vanish).
      Web copies are made by tools/make-web-copies.py.
      Still to come: a higher-res Crafty Apes logo, and an official
      Lightstorm file (ours came from a free logo site with a watermark,
      which the web copy crops out).
    */
    studios: [
      { name: "Sony Pictures Entertainment", logo: L("sony-pictures-entertainment.svg"), light: true },
      { name: "The Walt Disney Studios", logo: L("the-walt-disney-studios.svg"), light: true },
      { name: "Warner Bros. Pictures", logo: L("warner-bros-pictures.svg"), light: true },
      { name: "Paramount Pictures", logo: L("paramount-pictures.svg") },
      { name: "20th Century Fox", logo: L("20th-century-fox.svg"), light: true },
      { name: "Marvel Studios", logo: L("marvel-studios.svg"), light: true },
      { name: "Netflix", logo: L("netflix.svg") },
      { name: "Apple", logo: L("apple.svg"), light: true },
      { name: "Lightstorm Entertainment", logo: L("lightstorm-entertainment.svg"), light: true },
      { name: "New Line Cinema", logo: L("new-line-cinema.svg"), light: true },
      { name: "TriStar Pictures", logo: L("tristar-pictures.svg"), light: true },
      { name: "Screen Gems", logo: L("screen-gems.svg") },
      { name: "Bad Robot", logo: L("bad-robot.svg"), light: true },
      { name: "MACRO Films", logo: L("macro-films.svg") },
      { name: "Entertainment One", logo: L("eone-films-entertainment-one.svg") },
      { name: "Industrial Light & Magic", logo: L("industrial-light-magic.svg") },
      { name: "Wētā FX", logo: L("weta-fx.svg"), light: true },
      { name: "Sony Pictures Imageworks", logo: L("sony-pictures-imageworks.svg") },
      { name: "Framestore", logo: L("framestore.svg") },
      { name: "Rising Sun Pictures", logo: L("rising-sun-pictures.svg") },
      { name: "Mr. X", logo: L("mr-x-vfx.png") },
      { name: "Crafty Apes", logo: L("crafty-apes.png"), light: true },
      { name: "Rocket Science VFX", logo: L("rocket-science-vfx.svg") },
      { name: "Cumulus Visual Effects", logo: L("cumulus-visual-effects.svg") },
    ] satisfies { name: string; logo: string; light?: boolean }[],
  },

  contact: {
    headline: "Let's make it",
    headlineGold: "together.",
    button: "Email ML Productions",
    note: "Available for domestic and international engagements.",
  },

  footer: "© 2026 ML PRODUCTIONS. BOUTIQUE FILM & VFX PRODUCTION CONSULTING.",
} as const;
