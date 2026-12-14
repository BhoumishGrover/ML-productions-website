/*
  env.ts: where the site's Sanity content lives. None of these are secrets:
  the project ID ends up in the public page code anyway. Kept here instead
  of in environment variables so Vercel and Netlify need no extra setup.
*/
export const projectId = "c0tvqw2t";
export const dataset = "production";
/* The date pins Sanity's API behaviour, so later API changes can't break the site. */
export const apiVersion = "2026-12-14";
