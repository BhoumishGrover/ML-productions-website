/*
  sanity.cli.ts: settings for Sanity's command-line tool (npx sanity ...):
  which project this folder belongs to, and the Studio's hosted address.
*/
import { defineCliConfig } from "sanity/cli";
import { projectId, dataset } from "./src/sanity/env";

export default defineCliConfig({
  api: { projectId, dataset },
  // The Studio goes live at https://ml-productions.sanity.studio (if that name is free).
  studioHost: "ml-productions",
  // Sanity's ID for the deployed Studio (not a secret), so `npx sanity deploy` doesn't ask for it.
  deployment: { appId: "tqhuwp9axkkxlqfwmju101xc" },
});
