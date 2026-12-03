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

  Images are web copies made by tools/make-web-copies.py from the originals
  in client-assets/ (outside the repo): 2:3, at most 1000×1500, WebP.

  Later this list will come from the CMS instead of this file, so it's kept
  as plain data: title, year, image. Nothing else.

  Still to come: Boys 2 (ML Productions; poster on its way from Michelle)
  and Malus (left off until it's released with an official poster).
*/

import POSTER_COLORS from "./poster-colors.json";

export type Project = {
  title: string;
  /** Year of release. */
  year: number;
  /** Path under /public. */
  image: string;
};

const career = (file: string) => `/media/posters/career/${file}.webp`;
const mlp = (file: string) => `/media/posters/ml-productions/${file}.webp`;

export const CAREER: readonly Project[] = [
  { title: "Avatar", year: 2009, image: career("avatar-2009") },
  { title: "King Kong", year: 2005, image: career("king-kong-2005") },
  { title: "Michael Jackson's This Is It", year: 2009, image: career("michael-jacksons-this-is-it-2009") },
  { title: "The Day After Tomorrow", year: 2004, image: career("the-day-after-tomorrow-2004") },
  { title: "Hotel Transylvania", year: 2012, image: career("hotel-transylvania-2012") },
  { title: "Cloudy with a Chance of Meatballs", year: 2009, image: career("cloudy-with-a-chance-of-meatballs-2009") },
  { title: "Taylor Swift – We Are Never Ever Getting Back Together", year: 2012, image: career("taylor-swift-we-are-never-ever-getting-back-together-2012") },
  { title: "The Smurfs", year: 2011, image: career("the-smurfs-2011") },
  { title: "Star Trek: Nemesis", year: 2002, image: career("star-trek-nemesis-2002") },
  { title: "Total Recall", year: 2012, image: career("total-recall-2012") },
  { title: "Surf's Up", year: 2007, image: career("surfs-up-2007") },
  { title: "White House Down", year: 2013, image: career("white-house-down-2013") },
  { title: "This Is the End", year: 2013, image: career("this-is-the-end-2013") },
  { title: "The Green Hornet", year: 2011, image: career("the-green-hornet-2011") },
  { title: "Garfield: The Movie", year: 2004, image: career("garfield-the-movie-2004") },
  { title: "The Time Machine", year: 2002, image: career("the-time-machine-2002") },
  { title: "No Good Deed", year: 2014, image: career("no-good-deed-2014") },
  { title: "Battle of the Year", year: 2013, image: career("battle-of-the-year-2013") },
  { title: "Bon Jovi – What Do You Got?", year: 2010, image: career("bon-jovi-what-do-you-got-2010") },
  { title: "Happy Endings", year: 2011, image: career("happy-endings-2011") },
  { title: "StormRider", year: 2001, image: career("stormrider-2001") },
];

export const ML_PRODUCTIONS: readonly Project[] = [
  { title: "Avatar: The Way of Water", year: 2022, image: mlp("avatar-the-way-of-water-2022") },
  { title: "Doctor Strange in the Multiverse of Madness", year: 2022, image: mlp("doctor-strange-in-the-multiverse-of-madness-2022") },
  { title: "ABBA Voyage", year: 2022, image: mlp("abba-voyage") },
  { title: "Wonder Woman 1984", year: 2020, image: mlp("wonder-woman-1984-2020") },
  { title: "Justice League", year: 2017, image: mlp("justice-league-2017") },
  { title: "Suicide Squad", year: 2016, image: mlp("suicide-squad-2016") },
  { title: "Elvis", year: 2022, image: mlp("elvis-2022") },
  { title: "WandaVision", year: 2021, image: mlp("wandavision-2021") },
  { title: "Obi-Wan Kenobi", year: 2022, image: mlp("obi-wan-kenobi-2022") },
  { title: "Mulan", year: 2020, image: mlp("mulan-2020") },
  { title: "Mortal Kombat", year: 2021, image: mlp("mortal-kombat-2021") },
  { title: "Alita: Battle Angel", year: 2019, image: mlp("alita-battle-angel-2019") },
  { title: "Secret Invasion", year: 2023, image: mlp("secret-invasion-2023") },
  { title: "Greyhound", year: 2020, image: mlp("greyhound-2020") },
  { title: "The Christmas Chronicles 2", year: 2020, image: mlp("the-christmas-chronicles-2-2020") },
  { title: "Bruised", year: 2021, image: mlp("bruised-2021") },
  { title: "Billy Lynn's Long Halftime Walk", year: 2016, image: mlp("billy-lynns-long-halftime-walk-2016") },
  { title: "Freaky Tales", year: 2025, image: mlp("freaky-tales-2025") },
  { title: "Mike", year: 2022, image: mlp("mike-2022") },
];

/* ---------- helpers ---------- */

/** The small 400×600 copy of a poster, for the 3D scene (floating posters, ring). */
export const texturePath = (p: Project) => p.image.replace(/\/([^/]+)\.webp$/, "/3d/$1.webp");

/** "Avatar · 2009": the hover label. */
export const labelOf = (p: Project) => `${p.title} · ${p.year}`;

/**
 * Three colours picked from the poster (main, secondary, dark base), made by
 * tools/make-web-copies.py. The carousel floods the page and tints the 3D
 * world with them.
 */
export function colorsOf(p: Project): [string, string, string] {
  const c = (POSTER_COLORS as Record<string, string[]>)[p.image];
  return c ? [c[0], c[1], c[2]] : ["#c9a95a", "#5a3d8a", "#0d0a12"];
}
