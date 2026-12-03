/*
  films.ts: STAND-IN data for the liquid showcase only.

  The galleries now use Michelle's real posters (content/projects.ts).
  What's left here:
  - FILMS + SHOWCASE: colours for the four painted "clips" in the liquid
    showcase, until real video arrives (the Drive's Showcase Clips folder
    is still empty).
*/

export type FilmKind = "ML PRODUCTIONS" | "CAREER HIGHLIGHT";

export type Film = {
  title: string;
  kind: FilmKind;
  /** Three stand-in colours: main glow, secondary glow, dark base. */
  colors: readonly [a: string, b: string, base: string];
};

const ML: FilmKind = "ML PRODUCTIONS";
const CH: FilmKind = "CAREER HIGHLIGHT";

export const FILMS: readonly Film[] = [
  { title: "ABBA Voyage", kind: ML, colors: ["#e04ac8", "#3b6bff", "#1a0b3a"] },
  { title: "Avatar", kind: CH, colors: ["#2fa6ff", "#2bd9b5", "#04122b"] },
  { title: "Freaky Tales", kind: ML, colors: ["#ff5a36", "#ffc23d", "#2a0a12"] },
  { title: "King Kong", kind: CH, colors: ["#aeb6bf", "#56664c", "#111416"] },
  { title: "Wonder Woman 1984", kind: ML, colors: ["#ffb23f", "#e03a2e", "#2b0e05"] },
  { title: "The Green Hornet", kind: CH, colors: ["#39d36b", "#0f7a55", "#04140b"] },
  { title: "Mulan", kind: ML, colors: ["#e8343f", "#f2b45a", "#2a0608"] },
  { title: "The Day After Tomorrow", kind: CH, colors: ["#9fd3ff", "#5a7bd6", "#081428"] },
  { title: "WandaVision", kind: ML, colors: ["#c83a7a", "#f2e4b8", "#20101c"] },
  { title: "Cloudy with a Chance of Meatballs", kind: CH, colors: ["#ffcf4a", "#ff7a59", "#2b1205"] },
  { title: "Avatar: The Way of Water", kind: ML, colors: ["#2fa6ff", "#2bd9b5", "#04122b"] },
  { title: "Total Recall", kind: CH, colors: ["#ff4d6d", "#4dd0ff", "#0b0a1c"] },
];

/*
  The liquid showcase: four "clips", each pointing at a film above for its
  colours. STAND-INS: animated drawings until real footage arrives (the
  Drive's Showcase Clips folder is still empty).
*/
export const SHOWCASE: readonly { title: string; caption: string; film: number }[] = [
  { title: "Avatar", caption: "Career highlight. Digital Production Manager, Lightstorm.", film: 1 },
  { title: "ABBA Voyage", caption: "ML Productions", film: 0 },
  { title: "King Kong", caption: "Career highlight", film: 3 },
  { title: "WandaVision", caption: "ML Productions", film: 8 },
];
