/*
  faqList.ts: the FAQ, in display order. Mirrors FaqItem in src/content/faq.ts.
  "Working together" questions also appear near the contact form.
*/
import { defineArrayMember, defineField, defineType } from "sanity";
import { line, para } from "./fields";
import { titleFor } from "../structure";

export const faqList = defineType({
  name: "faqList",
  title: "FAQ",
  type: "document",
  // The page title at the top of the editor (otherwise Sanity guesses one from a text box).
  preview: { select: { id: "_id" }, prepare: ({ id }) => ({ title: titleFor(id) }) },
  fields: [
    defineField({
      name: "items",
      title: "Questions",
      description: "Drag to reorder.",
      type: "array",
      of: [
        defineArrayMember({
          name: "faqItem",
          type: "object",
          fields: [
            defineField({
              name: "group",
              title: "Kind of question",
              type: "string",
              options: {
                list: [
                  { title: "About Michelle", value: "who" },
                  { title: "Working together (also shown by the contact form)", value: "how" },
                ],
                layout: "radio",
              },
              validation: (rule) => rule.required(),
            }),
            line("q", "Question", 120),
            para("a", "Answer, in Michelle's own words", 600),
          ],
          preview: { select: { title: "q", subtitle: "group" } },
        }),
      ],
    }),
  ],
});
