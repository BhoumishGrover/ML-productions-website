/*
  structure.ts: the Studio's left-hand menu.

  Instead of Sanity's default "make as many documents as you like" lists,
  each menu item opens one fixed document. The site reads these exact IDs,
  so Michelle can't accidentally create a list the site would ignore.
*/
import type { StructureResolver } from "sanity/structure";

export const SINGLETONS = [
  { id: "siteText", type: "siteText", title: "Website text" },
  { id: "careerPosters", type: "posterList", title: "Career posters" },
  { id: "mlProductionsPosters", type: "posterList", title: "ML Productions posters" },
  { id: "faq", type: "faqList", title: "FAQ" },
  { id: "logos", type: "logoList", title: "Studio logos" },
];

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Website content")
    .items(
      SINGLETONS.map(({ id, type, title }) =>
        S.listItem().title(title).id(id).child(S.document().schemaType(type).documentId(id).title(title)),
      ),
    );
