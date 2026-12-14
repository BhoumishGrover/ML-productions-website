/*
  siteText.ts: "Website text", Michelle's own words on the page.
  Field names mirror SITE in src/content/site.ts, so connecting is simple.
  Interface text (buttons, hints, form messages, cookie banner) and the
  film-style labels stay in site.ts on purpose (decided 2026-12-14).
*/
import { defineArrayMember, defineField, defineType } from "sanity";
import { line, para } from "./fields";

export const siteText = defineType({
  name: "siteText",
  title: "Website text",
  type: "document",
  groups: [
    { name: "hero", title: "Opening", default: true },
    { name: "services", title: "Services" },
    { name: "about", title: "About" },
    { name: "sections", title: "Section titles" },
    { name: "contact", title: "Contact" },
  ],
  fields: [
    defineField({
      name: "hero",
      title: "Opening screen",
      type: "object",
      group: "hero",
      fields: [
        line("headline", "Headline (white)", 50),
        line("headlineGold", "Headline (gold, second line)", 35),
        para("body", "Short introduction", 160),
      ],
    }),
    defineField({
      name: "services",
      title: "Services",
      type: "object",
      group: "services",
      fields: [
        defineField({
          name: "cards",
          title: "The three service cards",
          description: "Drag to reorder. The numbers 01–03 follow the order.",
          type: "array",
          validation: (rule) => rule.required().length(3),
          of: [
            defineArrayMember({
              name: "card",
              type: "object",
              fields: [
                line("title", "Title", 60),
                line("back", "Line on the back of the card", 50),
                line("tags", "Tags", 60, 'Separate with " / ", e.g. "Producing / Rescue / Vendor consulting".'),
              ],
              preview: { select: { title: "title", subtitle: "back" } },
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "about",
      title: "About",
      type: "object",
      group: "about",
      fields: [
        line("name", "Name", 40),
        line("role", "Role", 40),
        para("body", "Short bio", 200),
        defineField({
          name: "portrait",
          title: "Portrait",
          description: "Click the crop icon to mark the face, so it's never cut off.",
          type: "image",
          options: { hotspot: true },
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: "values",
          title: "The three numbers",
          type: "array",
          validation: (rule) => rule.required().length(3),
          of: [
            defineArrayMember({
              name: "value",
              type: "object",
              fields: [line("big", "Number", 8, 'e.g. "25+"'), line("small", "Under the number", 25)],
              preview: { select: { title: "big", subtitle: "small" } },
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "split",
      title: "Experience line",
      description: "The sentence under the big moving words.",
      type: "object",
      group: "sections",
      fields: [para("credit", "Sentence", 220)],
    }),
    defineField({
      name: "career",
      title: "Career posters section",
      type: "object",
      group: "sections",
      fields: [line("heading", "Title", 50)],
    }),
    defineField({
      name: "productions",
      title: "ML Productions section",
      type: "object",
      group: "sections",
      fields: [line("heading", "Title", 50), para("note", "Note under the carousel", 180)],
    }),
    defineField({
      name: "ring",
      title: "Ring of frames section",
      type: "object",
      group: "sections",
      fields: [line("heading", "Title", 60)],
    }),
    defineField({
      name: "collaborations",
      title: "Studios & collaborations section",
      type: "object",
      group: "sections",
      fields: [line("heading", "Title", 50)],
    }),
    defineField({
      name: "contact",
      title: "Contact",
      type: "object",
      group: "contact",
      fields: [
        line("headline", "Headline (white)", 25),
        line("headlineGold", "Headline (gold)", 20),
        line("note", "Note", 90),
        defineField({
          name: "email",
          title: "Email shown on the site",
          description: "Only what visitors see. Contact-form messages go to the inbox set up by the developer.",
          type: "string",
          validation: (rule) => rule.required().email(),
        }),
        defineField({
          name: "phones",
          title: "Phone numbers",
          type: "array",
          of: [
            defineArrayMember({
              name: "phone",
              type: "object",
              fields: [
                line("label", "Country", 15, 'e.g. "US"'),
                defineField({
                  name: "display",
                  title: "Number, with country code",
                  description: 'e.g. "+1 310 482 9697". Phones dial it when tapped.',
                  type: "string",
                  validation: (rule) => rule.required().regex(/^\+[\d ]{7,20}$/, { name: "international number" }),
                }),
              ],
              preview: { select: { title: "label", subtitle: "display" } },
            }),
          ],
        }),
        defineField({ name: "linkedin", title: "LinkedIn link", type: "url", validation: (rule) => rule.required() }),
        defineField({
          name: "calendlyUrl",
          title: "Calendly booking link",
          description: "Leave empty until the booking page exists; the site then says booking opens soon.",
          type: "url",
        }),
      ],
    }),
    defineField({ ...line("footer", "Footer line", 100), group: "contact" }),
  ],
});
