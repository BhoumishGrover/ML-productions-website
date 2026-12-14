/*
  projects.ts: Michelle's two kinds of work, from her "Projects" list.

  - CAREER: projects she worked on directly, as a studio executive,
    producer, production supervisor or coordinator. Shown as the floating
    3D posters after About ("Studio & Production Career").
  - ML_PRODUCTIONS: projects under ML Productions, brought to VFX studios
    as business development. Shown in the carousel ("ML Productions: VFX
    Partnerships"). Per the handoff, these are NOT on-screen credits.
  The ring of frames mixes both lists.

  Each list is in display order: the most recognisable titles first.
  Hover labels show only the title and year.

  The lists come from Sanity ("Career posters" and "ML Productions
  posters" in the Studio), through the snapshot scripts/fetch-content.ts
  makes before each build (src/content/cms.json). Images are copies it
  downloads into public/media/cms/: 1000×1500 cards and 400×600 3D copies.
*/

import POSTER_COLORS from "./poster-colors.json";
import CMS from "./cms.json";

export type Project = {
  title: string;
  /** Year of release. */
  year: number;
  /** Path under /public. */
  image: string;
  /** Sanity's ID for the image; picks our hand-made colours (poster-colors.json). */
  assetId: string;
  /** Sanity's colours for the image, used when we have none of our own. */
  palette: (string | null)[];
};

export const CAREER: readonly Project[] = CMS.career;
export const ML_PRODUCTIONS: readonly Project[] = CMS.mlProductions;

/* ---------- helpers ---------- */

/** The small 400×600 copy of a poster, for the 3D scene (floating posters, ring). */
export const texturePath = (p: Project) => p.image.replace(/\/([^/]+)\.webp$/, "/3d/$1.webp");

/** "Avatar · 2009": the hover label. */
export const labelOf = (p: Project) => `${p.title} · ${p.year}`;

/**
 * Three colours per poster (main, secondary, dark base). The carousel
 * floods the page and tints the 3D world with them. The 40 original posters
 * use the ones tools/make-web-copies.py picked (poster-colors.json, keyed by
 * Sanity image ID); posters added later use Sanity's own picks.
 */
export function colorsOf(p: Project): [string, string, string] {
  const c = (POSTER_COLORS as Record<string, string[]>)[p.assetId] ?? p.palette;
  return [c[0] ?? "#c9a95a", c[1] ?? "#5a3d8a", c[2] ?? "#0d0a12"];
}
