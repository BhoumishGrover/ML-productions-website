/*
  import-posters.ts: a ONE-TIME copy of the posters from
  src/content/projects.ts into Sanity's two fixed lists
  ("Career posters" and "ML Productions posters"), same order, same images.

  Try it first without writing anything:
    DRY=1 npx sanity exec scripts/import-posters.ts
  Then for real (borrows the login saved by "npx sanity login"; nothing to copy):
    npx sanity exec scripts/import-posters.ts --with-user-token

  Safety: it refuses to touch a list that already exists in Sanity, so it
  can never wipe Michelle's edits. FORCE=1 overrides that on purpose.
  Re-uploading the same image is harmless: Sanity spots identical files
  and reuses the one it already has.
*/
import { createReadStream, existsSync } from "node:fs";
import { basename, join } from "node:path";
import { getCliClient } from "sanity/cli";
import { CAREER, ML_PRODUCTIONS, type Project } from "../src/content/projects";
import { apiVersion } from "../src/sanity/env";

const DRY = process.env.DRY === "1";
const FORCE = process.env.FORCE === "1";
const client = getCliClient({ apiVersion });

const LISTS = [
  { id: "careerPosters", projects: CAREER },
  { id: "mlProductionsPosters", projects: ML_PRODUCTIONS },
];

async function toPoster(p: Project) {
  const file = join(process.cwd(), "public", p.image);
  if (!existsSync(file)) throw new Error(`Missing image for "${p.title}": ${file}`);
  // A stable key per poster (from its file name), so drag-reordering in the Studio tracks each row.
  const _key = basename(file, ".webp");
  if (DRY) return { _key, title: p.title, year: p.year, file };
  const asset = await client.assets.upload("image", createReadStream(file), { filename: basename(file) });
  return {
    _key,
    _type: "poster",
    title: p.title,
    year: p.year,
    image: { _type: "image", asset: { _type: "reference", _ref: asset._id } },
  };
}

for (const { id, projects } of LISTS) {
  if (!DRY && !FORCE && (await client.getDocument(id))) {
    console.log(`Skipped ${id}: it already exists in Sanity (FORCE=1 replaces it).`);
    continue;
  }
  const posters = [];
  for (const [i, p] of projects.entries()) {
    posters.push(await toPoster(p)); // one at a time, gentle on the API
    if (!DRY) console.log(`  ${id} ${i + 1}/${projects.length}: ${p.title}`); // uploads take a few seconds each
  }
  console.log(`${DRY ? "[dry run] would write" : "Writing"} ${id}: ${posters.length} posters`);
  if (DRY) console.table(posters);
  else await client.createOrReplace({ _id: id, _type: "posterList", posters });
}
console.log(DRY ? "Dry run finished. Nothing was sent to Sanity." : "Done. Open /studio to check.");
