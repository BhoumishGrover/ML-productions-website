/*
  robots.ts becomes /robots.txt: the rules search robots read first.
  Everything may be crawled. Preview copies are hidden with a header
  instead (PREVIEW_NOINDEX in next.config.ts), because a robot blocked
  here could never see that header.
*/
import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
