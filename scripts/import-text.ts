/*
  import-text.ts: a ONE-TIME copy of Michelle's words (from
  src/content/site.ts), the FAQ (src/content/faq.ts), her portrait and the
  24 studio logos into Sanity's fixed documents: "Website text", "FAQ" and
  "Studio logos". Same pattern and safety as import-posters.ts:

    DRY=1 npx sanity exec scripts/import-text.ts                  (try, writes nothing)
    npx sanity exec scripts/import-text.ts --with-user-token     (for real)

  It refuses to touch a document that already exists (FORCE=1 overrides).
*/
import { createReadStream, existsSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { getCliClient } from "sanity/cli";
import { SITE } from "../src/content/site";
import { FAQ } from "../src/content/faq";
import { apiVersion } from "../src/sanity/env";

const DRY = process.env.DRY === "1";
const FORCE = process.env.FORCE === "1";
const client = getCliClient({ apiVersion });

/** Uploads a file from /public and returns an image field pointing at it. */
async function image(publicPath: string) {
  const file = join(process.cwd(), "public", publicPath);
  if (!existsSync(file)) throw new Error(`Missing file: ${file}`);
  if (DRY) return { file };
  const asset = await client.assets.upload("image", createReadStream(file), { filename: basename(file) });
  console.log(`  uploaded ${basename(file)}`);
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const DOCS: { id: string; build: () => Promise<Record<string, unknown>> }[] = [
  {
    id: "siteText",
    build: async () => ({
      _type: "siteText",
      hero: { headline: SITE.hero.headline, headlineGold: SITE.hero.headlineGold, body: SITE.hero.body },
      services: {
        cards: SITE.services.cards.map((c) => ({ _key: key(c.title), _type: "card", title: c.title, back: c.back, tags: c.tags })),
      },
      about: {
        name: SITE.about.name,
        role: SITE.about.role,
        body: SITE.about.body,
        portrait: await image(SITE.about.portrait.src),
        values: SITE.about.values.map((v) => ({ _key: key(v.small), _type: "value", big: v.big, small: v.small })),
      },
      split: { credit: SITE.split.credit },
      career: { heading: SITE.career.heading },
      productions: { heading: SITE.productions.heading, note: SITE.productions.note },
      ring: { heading: SITE.ring.heading },
      collaborations: { heading: SITE.collaborations.heading },
      contact: {
        headline: SITE.contact.headline,
        headlineGold: SITE.contact.headlineGold,
        note: SITE.contact.note,
        email: SITE.email,
        // Only label + number: the tap-to-call form is worked out from the number when the site reads it.
        phones: SITE.phones.map((p) => ({ _key: key(p.label), _type: "phone", label: p.label, display: p.display })),
        linkedin: SITE.linkedin,
        ...(SITE.contact.calendlyUrl ? { calendlyUrl: SITE.contact.calendlyUrl } : {}),
      },
      footer: SITE.footer,
    }),
  },
  {
    id: "faq",
    build: async () => ({
      _type: "faqList",
      items: FAQ.map((f, i) => ({ _key: `q${i + 1}`, _type: "faqItem", group: f.group, q: f.q, a: f.a })),
    }),
  },
  {
    id: "logos",
    build: async () => {
      const studios = [];
      for (const s of SITE.collaborations.studios) {
        studios.push({
          _key: basename(s.logo, extname(s.logo)),
          _type: "studio",
          name: s.name,
          logo: await image(s.logo),
          light: "light" in s && s.light === true,
        });
      }
      return { _type: "logoList", studios };
    },
  },
];

for (const { id, build } of DOCS) {
  if (!DRY && !FORCE && (await client.getDocument(id))) {
    console.log(`Skipped ${id}: it already exists in Sanity (FORCE=1 replaces it).`);
    continue;
  }
  const doc = await build();
  if (DRY) console.log(`[dry run] would write ${id}:\n${JSON.stringify(doc, null, 1).slice(0, 1500)}\n`);
  else {
    await client.createOrReplace({ _id: id, ...doc } as { _id: string; _type: string });
    console.log(`Wrote ${id}`);
  }
}
console.log(DRY ? "Dry run finished. Nothing was sent to Sanity." : "Done. Open the Studio to check.");
