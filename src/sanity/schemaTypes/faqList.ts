/*
  faqList.ts: the FAQ, in display order. Mirrors FaqItem in src/content/faq.ts.
  "Working together" questions also appear near the contact form.
*/
import { defineArrayMember, defineField, defineType } from "sanity";
import { line, para } from "./fields";

export const faqList = defineType({
  name: "faqList",
  title: "FAQ",
  type: "document",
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
