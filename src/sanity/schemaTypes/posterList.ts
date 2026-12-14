/*
  posterList.ts: one list of posters, in display order.

  Used twice: "Career posters" and "ML Productions posters" (two fixed
  documents, set up in structure.ts). Each list is an array, so Michelle
  reorders posters by dragging them; the site shows them in that order.
  Each poster mirrors the Project type in src/content/projects.ts.
*/
import { defineArrayMember, defineField, defineType } from "sanity";
import { titleFor } from "../structure";

export const posterList = defineType({
  name: "posterList",
  title: "Poster list",
  type: "document",
  // The page title at the top of the editor (otherwise Sanity guesses one from a text box).
  preview: { select: { id: "_id" }, prepare: ({ id }) => ({ title: titleFor(id) }) },
  fields: [
    defineField({
      name: "posters",
      title: "Posters",
      description: "Drag to reorder. The most recognisable titles go first.",
      type: "array",
      of: [
        defineArrayMember({
          name: "poster",
          title: "Poster",
          type: "object",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "year",
              title: "Year of release",
              type: "number",
              validation: (rule) => rule.required().integer().min(1900).max(2100),
            }),
            defineField({
              name: "image",
              title: "Poster image",
              description: "Portrait (2:3). Click the crop icon to mark the part that must never be cut off.",
              type: "image",
              options: { hotspot: true },
              validation: (rule) => rule.required(),
            }),
          ],
          // How each row looks in the list: the poster thumbnail, title and year.
          preview: { select: { title: "title", subtitle: "year", media: "image" } },
        }),
      ],
    }),
  ],
});
