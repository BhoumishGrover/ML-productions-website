/*
  fetch-content.ts: the "snapshot before build" (decided 2026-12-14).

  Runs automatically before `npm run dev` and `npm run build` (predev /
  prebuild in package.json). It:
  1. reads Michelle's published content from Sanity,
  2. downloads every image, at the sizes the site uses, into
     public/media/cms/ (so visitors only ever contact her own domain),
  3. writes src/content/cms.json, which site.ts, projects.ts and faq.ts read.
  Both outputs are generated, so they're in .gitignore.

  If Sanity can't be reached or anything is missing, it stops with an
  error, which stops the build: the live site stays on its last good
  version. No token is needed; the dataset is public (read-only).
*/
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createImageUrlBuilder } from "@sanity/image-url";
import { getCliClient } from "sanity/cli";
import { apiVersion } from "../src/sanity/env";

const client = getCliClient({ apiVersion, useCdn: false, perspective: "published" });
const urlFor = createImageUrlBuilder(client);
const PUBLIC = join(process.cwd(), "public");
const OUT = "/media/cms"; // web path; files land in public/media/cms

type Img = {
  asset: { _id: string; url: string; extension: string; palette?: Record<string, { background: string } | undefined> };
  hotspot?: unknown;
  crop?: unknown;
};

const QUERY = `{
  "text": *[_id == "siteText"][0]{..., about{..., portrait{..., asset->}}},
  "career": *[_id == "careerPosters"][0].posters[]{_key, title, year, image{..., asset->{_id, url, extension, "palette": metadata.palette}}},
  "mlp": *[_id == "mlProductionsPosters"][0].posters[]{_key, title, year, image{..., asset->{_id, url, extension, "palette": metadata.palette}}},
  "faq": *[_id == "faq"][0].items[]{group, q, a},
  "logos": *[_id == "logos"][0].studios[]{_key, name, light, logo{asset->{_id, url, extension}}}
}`;

const wanted = new Set<string>(); // every file this run needs, relative to public/media/cms
const downloads: [string, string][] = []; // [remote url, local file]

/** Queues a download (skipped if the file is already there) and returns its web path. */
function file(url: string, name: string): string {
  wanted.add(name);
  const local = join(PUBLIC, OUT, name);
  if (!existsSync(local)) downloads.push([url, local]);
  return `${OUT}/${name}`;
}

/** The asset ID goes in the file name, so a replaced image gets a new name (no stale browser caches). */
const stem = (key: string, img: Img) => `${key}-${img.asset._id.split("-")[1].slice(0, 8)}`;

function poster(list: string, p: { _key: string; title: string; year: number; image: Img }) {
  if (!p.image?.asset) throw new Error(`Poster "${p.title}" has no image.`);
  const name = `posters/${list}/${stem(p._key, p.image)}.webp`;
  // Card copy (1000×1500) and the small 3D copy (400×600), both cropped around her hotspot.
  const sized = (w: number, h: number) => urlFor.image(p.image).width(w).height(h).fit("crop").format("webp").quality(80).url();
  file(sized(400, 600), name.replace(/\/([^/]+)$/, "/3d/$1"));
  const pal = p.image.asset.palette ?? {};
  return {
    title: p.title,
    year: p.year,
    image: file(sized(1000, 1500), name),
    assetId: p.image.asset._id,
    // Fallback colours for posters added in the Studio (projects.ts prefers our hand-made ones).
    palette: [pal.vibrant ?? pal.dominant, pal.lightVibrant ?? pal.muted, pal.darkMuted ?? pal.darkVibrant].map((c) => c?.background ?? null),
  };
}

const data = await client.fetch(QUERY);
for (const k of ["text", "career", "mlp", "faq", "logos"]) if (!data[k]) throw new Error(`Sanity has no "${k}" content. Was it deleted or unpublished?`);

const t = data.text;
const portrait = t.about.portrait as Img;
const cms = {
  text: {
    hero: t.hero,
    services: { cards: t.services.cards.map((c: object, i: number) => ({ number: String(i + 1).padStart(2, "0"), ...c })) },
    about: {
      ...t.about,
      portrait: { src: file(urlFor.image(portrait).width(1304).height(1564).fit("crop").format("webp").quality(85).url(), `portrait/${stem("portrait", portrait)}.webp`), width: 1304, height: 1564 },
    },
    split: t.split,
    career: t.career,
    productions: t.productions,
    ring: t.ring,
    faq: t.faq,
    collaborations: {
      heading: t.collaborations.heading,
      // Logos as uploaded (SVG stays SVG), so they stay sharp at any size.
      studios: data.logos.map((s: { _key: string; name: string; light?: boolean; logo: Img }) => ({
        name: s.name,
        logo: file(s.logo.asset.url, `logos/${stem(s._key, s.logo)}.${s.logo.asset.extension}`),
        light: s.light === true,
      })),
    },
    contact: t.contact,
    footer: t.footer,
  },
  career: data.career.map((p: Parameters<typeof poster>[1]) => poster("career", p)),
  mlProductions: data.mlp.map((p: Parameters<typeof poster>[1]) => poster("ml-productions", p)),
  faq: data.faq,
};

// Download what's new, 8 at a time.
for (let i = 0; i < downloads.length; i += 8) {
  await Promise.all(
    downloads.slice(i, i + 8).map(async ([url, local]) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Download failed (${res.status}): ${url}`);
      mkdirSync(join(local, ".."), { recursive: true });
      writeFileSync(local, Buffer.from(await res.arrayBuffer()));
    }),
  );
}

// Remove files no longer used (e.g. a poster image Michelle replaced).
const root = join(PUBLIC, OUT);
mkdirSync(root, { recursive: true });
for (const f of readdirSync(root, { recursive: true, withFileTypes: true }))
  if (f.isFile()) {
    const rel = join(f.parentPath, f.name).slice(root.length + 1);
    if (!wanted.has(rel)) rmSync(join(root, rel));
  }

writeFileSync(join(process.cwd(), "src/content/cms.json"), JSON.stringify(cms, null, 2) + "\n");
console.log(`Sanity content saved: ${cms.career.length} + ${cms.mlProductions.length} posters, ${cms.faq.length} FAQ, ${cms.text.collaborations.studios.length} logos (${downloads.length} new image files).`);
