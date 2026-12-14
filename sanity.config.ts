/*
  sanity.config.ts: the Sanity Studio (Michelle's editing screen).
  It's hosted by Sanity, not by this website: `npx sanity deploy` builds it
  from this file and publishes it at the address in sanity.cli.ts.
  Only needed again when the Studio's code (fields, menu) changes, never
  when Michelle edits content.
*/
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { projectId, dataset } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { structure, SINGLETONS } from "./src/sanity/structure";

const singletonTypes = new Set(SINGLETONS.map((s) => s.type));

export default defineConfig({
  projectId,
  dataset,
  title: "ML Productions",
  schema: { types: schemaTypes },
  plugins: [structureTool({ structure })],
  document: {
    // The fixed documents can't be created again, duplicated or deleted; only edited and published.
    newDocumentOptions: (prev) => prev.filter((item) => !singletonTypes.has(item.templateId)),
    actions: (prev, { schemaType }) =>
      singletonTypes.has(schemaType) ? prev.filter(({ action }) => action === "publish" || action === "discardChanges" || action === "restore") : prev,
  },
});
