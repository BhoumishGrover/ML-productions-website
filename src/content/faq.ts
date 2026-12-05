/*
  faq.ts: Michelle's frequently asked questions ("Working Together"),
  word for word from her "For Bhoumish" document (2026-12-02).

  They appear in three places (the user's call, 2026-12-05):
  - "who": the 3 about her, inside the About chapter
  - "how": the 4 about working together, just before Contact
  - all 7 in the FAQ chapter after Contact (/faq), which also tells
    search engines and AI assistants about them (structured data)
*/

export type FaqItem = { q: string; a: string; group: "who" | "how" };

export const FAQ: readonly FaqItem[] = [
  {
    group: "who",
    q: "What areas of the entertainment industry do you specialize in?",
    a: "My work focuses on film, visual effects (VFX), post-production and the broader entertainment industry. I bring together producing, strategic consulting and business development to help clients navigate projects, identify opportunities and build meaningful industry relationships.",
  },
  {
    group: "who",
    q: "What types of clients do you work with?",
    a: "I collaborate with production companies, studios, post-production and VFX facilities, filmmakers and creative professionals. Whether working with established companies or emerging businesses, my approach is tailored to each client's goals and challenges.",
  },
  {
    group: "how",
    q: "Can you help with business development and strategic partnerships?",
    a: "Yes. Business development is a core part of my work. I help companies identify new opportunities, develop strategic relationships, expand their networks and explore partnerships that support long-term growth.",
  },
  {
    group: "how",
    q: "At what stage of a production can you get involved?",
    a: "I can become involved at different stages of a project, from early development and planning through production, post-production and delivery. My role depends on the project's needs and where my experience can provide the greatest value.",
  },
  {
    group: "who",
    q: "Do you work with international clients and productions?",
    a: "Absolutely. The entertainment industry is inherently global, and I work with clients, studios and creative partners across international markets. I help bridge geographical and operational differences to support effective collaboration.",
  },
  {
    group: "how",
    q: "Do you offer project-based consulting or ongoing partnerships?",
    a: "Both. I work on individual projects, specific business development initiatives and longer-term strategic engagements. Each collaboration is structured around the client's objectives and the level of support required.",
  },
  {
    group: "how",
    q: "How can we explore working together?",
    a: "Every collaboration begins with a conversation. Whether you're developing a project, seeking a production partner, expanding your business or exploring a new opportunity, I'd be happy to discuss how we might work together. Simply reach out through the contact page.",
  },
];
