/*
  logoList.ts: the studios on the split-flap board, in display order.
  Mirrors SITE.collaborations.studios in src/content/site.ts.
*/
import { defineArrayMember, defineField, defineType } from "sanity";
import { line } from "./fields";

export const logoList = defineType({
  name: "logoList",
  title: "Studio logos",
  type: "document",
  fields: [
    defineField({
      name: "studios",
      title: "Studios",
      description: "Drag to reorder: major studios first, then production companies, then VFX houses.",
      type: "array",
      of: [
        defineArrayMember({
          name: "studio",
          type: "object",
          fields: [
            line("name", "Studio name", 40),
            defineField({
              name: "logo",
              title: "Logo",
              description: "SVG is best; otherwise a PNG with a transparent background.",
              type: "image",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "light",
              title: "Dark logo (show it on a light tile)",
              description: "Turn on if the logo is black or dark, or it will vanish on the dark tile.",
              type: "boolean",
              initialValue: false,
            }),
          ],
          preview: { select: { title: "name", media: "logo" } },
        }),
      ],
    }),
  ],
});
