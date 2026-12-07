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
  /** TEMPORARY: her personal address until the domain email exists (Google Workspace). */
  email: "michelle.v.leigh@gmail.com",

  /*
    Her contact details, shown in the Contact chapter (and later the footer).
    "tel" is the dialling form used for tap-to-call links on phones.
  */
  phones: [
    { label: "US", display: "+1 310 482 9697", tel: "+13104829697" },
    { label: "France", display: "+33 6 82 06 13 25", tel: "+33682061325" },
  ],
  linkedin: "https://www.linkedin.com/in/michelle-leigh-92b8424/",

  hero: {
    eyebrow: "Film & VFX Production Consulting",
    headline: "Global Expertise. Creative Vision.",
    headlineGold: "Production Delivered.",
    body: "Boutique production consulting for studios, independent filmmakers, and production companies worldwide.",
    primary: "Frequently Asked Questions",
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


  split: {
    row1: ["Creative", "Vision"],
    row2: ["Production", "Delivered"],
    credit:
      "More than 25 years of studio-level production experience with an extensive international network across film, animation, and visual effects.",
  },

  /* The FAQ blocks (questions themselves are in content/faq.ts). */
  faq: {
    about: "Quick answers",
    howEyebrow: "Working together",
    howHeading: "Before you get in touch",
    howNote: "Four quick answers about how a collaboration with Michelle works. The contact form is right below.",
    howLink: "Go to the form",
    /* The screenplay page ("Before you get in touch"): decoration only, one scene heading per question. */
    scriptSlugs: ["INT. BOARDROOM – DAY", "INT. PRODUCTION OFFICE – DAY", "EXT. STUDIO LOT – DAY", "INT. FIRST MEETING – DAY"],
    scriptTitle: "WORKING TOGETHER",
    scriptSpeaker: "MICHELLE",
    scriptCut: "CUT TO: THE CONTACT FORM",
    /* The /faq chapter, as a conversation (components/Faq/FaqConversation.tsx). */
    fullEyebrow: "Frequently asked questions",
    fullHeading: "In conversation with Michelle",
    fullNote: "Tap a question, and Michelle answers in her own words.",
    cueHint: "Choose a question:",
    askDirect: "Ask Michelle directly",
    you: "You",
    michelle: "Michelle",
    conversationLabel: "Conversation with Michelle",
  },

  career: {
    eyebrow: "Productions & Experience",
    heading: "Studio & Production Career",
    hintMouse: "Hover a poster for its title.",
    hintTouch: "Tap a poster for its title.",
    allTitles: "See all titles",
    hideTitles: "Hide the list",
  },

  productions: {
    eyebrow: "Business Development",
    heading: "ML Productions: VFX Partnerships",
    note: "Contractual executive producing and consulting responsibilities are not represented as on-screen credits.",
  },

  ring: {
    eyebrow: "The work, in orbit",
    heading: "Frames from 25 years of production.",
  },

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
    note: "Available for domestic and international engagements.",
    /*
      Michelle's Calendly booking link (one meeting type), e.g.
      "https://calendly.com/her-name/30min". Empty until her Calendly
      account exists: the panel then shows a "being set up" card.
    */
    calendlyUrl: "",
    book: { title: "Book a call", note: "Pick a time that suits you. The invite goes straight to your calendar." },
    message: { title: "Send a message", note: "Prefer to write? Send Michelle a note about your project." },
    bookingSoon: "Online booking opens soon. Until then, email or call and Michelle will find a time.",
    // Shown instead of the calendar when the visitor hasn't accepted cookies.
    calendarGate: {
      text: "The calendar is provided by Calendly, which sets its own cookies.",
      button: "Show the calendar",
    },
  },

  /*
    The contact form ("Send a message"). Fields as Michelle proposed them
    (Name, Email, Company, Subject, Message), with Subject as a dropdown of
    her three services plus "Other". Her final OK is still pending.
  */
  form: {
    name: "Name",
    email: "Email",
    company: "Company",
    optional: "optional",
    subject: "What's it about?",
    subjectPlaceholder: "Choose one",
    /*
      The dropdown. "label" is what visitors see (her three services, as on
      the Services cards, plus Other). "tag" starts the email's subject line,
      so her inbox sorts by service: "[VFX Producing] New enquiry from …".
    */
    subjects: [
      { label: "VFX Producing & Production Consulting", tag: "VFX Producing" },
      { label: "Independent Film Producing & Financing", tag: "Indie Film" },
      { label: "Global VFX Partnerships & Vendor Sourcing", tag: "VFX Partnerships" },
      { label: "Something else", tag: "Other" },
    ],
    /* "Something else" swaps the dropdown for a box where they type their own subject. */
    topicPlaceholder: "Type your subject",
    topicBack: "Back to the list",
    message: "Message",
    messagePlaceholder: "A few lines about your project, timeline and where you're based.",
    send: "Send message",
    sending: "Sending…",
    sent: "Thank you. Your message is on its way to Michelle.",
    sentAgain: "Send another",
    failed: "Your message couldn't be sent. Please try again, or email",
    /* Shown in red under a field that's empty or wrong (rules in lib/contactRules.ts). */
    errors: {
      name: "Please enter your name.",
      emailMissing: "Please enter your email address.",
      email: "Please enter a full email address, like name@example.com.",
      subject: "Please choose what it's about.",
      topic: "Please enter a subject for your message.",
      message: "Please write a short message.",
      summary: "Please check the fields marked in red.",
      tooMany: "You've sent several messages in a short time. Please wait a few minutes and try again.",
    },
  },

  // The cookie banner. Text kept short; the details are in the Privacy Policy.
  cookies: {
    title: "Cookies",
    text: "May we use Google Analytics to see how the site is used? Nothing is tracked unless you accept.",
    more: "Privacy policy",
    accept: "Accept",
    reject: "Reject",
    settings: "Cookie settings",
  },

  footer: "© 2026 ML PRODUCTIONS. BOUTIQUE FILM & VFX PRODUCTION CONSULTING.",
} as const;
