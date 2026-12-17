/*
  sitemap.ts becomes /sitemap.xml: the list of pages handed to Google
  (in Search Console). Only the main page and the privacy page: the
  other addresses (/about, /contact…) point Google to "/" as the main
  one, and a sitemap should only list main pages.
*/
import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const builtAt = new Date(); // each build follows a real change (code or Michelle's edits)
  return [
    { url: SITE.url, lastModified: builtAt },
    { url: `${SITE.url}/privacy`, lastModified: builtAt },
  ];
}
