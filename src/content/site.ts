/*
  site.ts: the words on the page, chapter by chapter.

  All copy comes from the client's handoff doc and prototype 07. It lives
  here, not inside the components, so that:
  - you can edit wording without touching layout code
  - Michelle's own words now come from Sanity (via cms.json, the snapshot
    scripts/fetch-content.ts makes before each build); the interface text,
    film-style labels and form messages below stay here (2026-12-14)
*/

import CMS from "./cms.json";

/* Michelle's own words, edited in Sanity ("Website text", "Studio logos"). */
const C = CMS.text;

export const SITE = {
  /** The live address: the bare domain, chosen over www (2026-12-17). Used for Google: canonical, sitemap, robots, share links. */
  url: "https://mlproductions.co",

  /** TEMPORARY: her personal address until the domain email exists (Google Workspace). */
  email: C.contact.email,

  /*
    Her contact details, shown in the Contact chapter (and later the footer).
    "tel" is the dialling form used for tap-to-call links on phones,
    worked out from the number: digits and the leading + only.
  */
  phones: C.contact.phones.map((p) => ({ label: p.label, display: p.display, tel: p.display.replace(/[^\d+]/g, "") })),
  linkedin: C.contact.linkedin,

  hero: {
    eyebrow: C.hero.eyebrow,
    headline: C.hero.headline,
    headlineGold: C.hero.headlineGold,
    body: C.hero.body,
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
    cards: C.services.cards,
  },

  about: {
    eyebrow: C.about.eyebrow,
    name: C.about.name,
    role: C.about.role,
    body: C.about.body,
    /** Approved upscaled portrait (no higher-res original exists). Shown at 280px max, cropped square. */
    portrait: C.about.portrait,
    values: C.about.values,
  },


  split: {
    row1: ["Creative", "Vision"],
    row2: ["Production", "Delivered"],
    credit: C.split.credit,
  },

  /* The FAQ blocks (questions themselves are in content/faq.ts). */
  faq: {
    about: "Quick answers",
    howEyebrow: C.faq.howEyebrow,
    howHeading: "Before you get in touch",
    howNote: "Four quick answers about how a collaboration with Michelle works. The contact form is right below.",
    howLink: "Go to the form",
    /* The screenplay page ("Before you get in touch"): decoration only, one scene heading per question. */
    scriptSlugs: ["INT. BOARDROOM – DAY", "INT. PRODUCTION OFFICE – DAY", "EXT. STUDIO LOT – DAY", "INT. FIRST MEETING – DAY"],
    scriptTitle: "WORKING TOGETHER",
    scriptSpeaker: "MICHELLE",
    scriptCut: "CUT TO: THE CONTACT FORM",
    /* The /faq chapter, as a conversation (components/Faq/FaqConversation.tsx). */
    fullEyebrow: C.faq.fullEyebrow,
    fullHeading: "In conversation with Michelle",
    fullNote: "Tap a question, and Michelle answers in her own words.",
    cueHint: "Choose a question:",
    askDirect: "Ask Michelle directly",
    you: "You",
    michelle: "Michelle",
    conversationLabel: "Conversation with Michelle",
  },

  career: {
    eyebrow: C.career.eyebrow,
    heading: C.career.heading,
    hintMouse: "Hover a poster for its title.",
    hintTouch: "Tap a poster for its title.",
    allTitles: "See all titles",
    hideTitles: "Hide the list",
  },

  productions: {
    eyebrow: C.productions.eyebrow,
    heading: C.productions.heading,
    note: C.productions.note,
  },

  ring: {
    eyebrow: C.ring.eyebrow,
    heading: C.ring.heading,
  },

  collaborations: {
    heading: C.collaborations.heading,
    /** Next to the split-flap counter (which shows how many studios there are). */
    countLabel: "Studios & partners",
    /*
      The studios on the split-flap board, in order, from "Studio logos" in
      Sanity. `light: true` = the logo is black or dark, so its tile is cream
      instead of dark (otherwise it would vanish).
    */
    studios: C.collaborations.studios,
  },

  contact: {
    headline: C.contact.headline,
    headlineGold: C.contact.headlineGold,
    note: C.contact.note,
    /*
      Michelle's Calendly booking link (one meeting type), e.g.
      "https://calendly.com/her-name/30min". Empty until her Calendly
      account exists: the panel then shows a "being set up" card.
    */
    calendlyUrl: (C.contact as { calendlyUrl?: string }).calendlyUrl ?? "",
    // The confirmation email to the visitor, from Sanity (Website text → Contact). None = not sent.
    autoReply: (C.contact as { autoReply?: { subject: string; body: string } }).autoReply ?? null,
    // "What happens next" under the message form, from Sanity (Website text → Contact). Hidden if empty.
    next: (C.contact as { next?: { heading: string; steps: string[] } }).next ?? { heading: "", steps: [] },
    book: { title: "Book a call", note: "Pick a time for a 30-minute phone call. The invite goes straight to your calendar." }, // says what Calendly's header says, since phones hide that header
    message: { title: "Send a message", note: "Prefer to write? Send Michelle a note about your project." },
    bookButton: "Choose a time", // phones: opens Calendly's pop-up
    bookOpening: "Opening…",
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
    sent: "Thanks for reaching out. Michelle typically responds within 1–2 business days.", // her wording, 2026-12-17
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

  footer: C.footer,
} as const;
