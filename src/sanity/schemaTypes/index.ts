/*
  The content types Michelle sees in the Studio.

  ⚠️ ADDING OR REMOVING A TYPE HERE? Also update the "Rebuild website"
  webhook filter on sanity.io (API → Webhooks), or edits to the new type
  will never reach the live site. Steps: README.md, "The rule".
*/
import { posterList } from "./posterList";
import { siteText } from "./siteText";
import { faqList } from "./faqList";
import { logoList } from "./logoList";

export const schemaTypes = [siteText, posterList, faqList, logoList];
