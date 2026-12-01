/*
  art.ts: drawing helpers for the STAND-IN artwork.

  Until the licensed posters and footage go in, the posters, ring frames
  and showcase "clips" are painted in code onto hidden <canvas> elements,
  then used as textures (images wrapped onto 3D shapes).

  When real images arrive, the poster and frame functions get replaced by
  image loading. roundedPlane() and canvasTexture() stay.
*/
import * as THREE from "three";
import type { Film } from "@/content/films";

type Ctx = CanvasRenderingContext2D;

/** Creates an offscreen canvas and its 2D drawing context. */
export function makeCanvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

/** A soft glowing circle of colour that fades to transparent. */
export function blob(x: Ctx, px: number, py: number, r: number, col: string) {
  const g = x.createRadialGradient(px, py, 0, px, py, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, x.canvas.width, x.canvas.height);
}

/** A mountain-ridge silhouette made from layered sine waves (fake landscape). */
export function ridge(x: Ctx, w: number, h: number, base: number, amp: number, seed: number, col: string) {
  x.beginPath();
  x.moveTo(0, h);
  for (let i = 0; i <= 80; i++) {
    const u = i / 80;
    const y = base - amp * (Math.sin(u * 6 + seed) * 0.5 + Math.sin(u * 15 + seed * 2.1) * 0.3 + Math.sin(u * 37 + seed) * 0.12);
    x.lineTo(u * w, y);
  }
  x.lineTo(w, h);
  x.closePath();
  x.fillStyle = col;
  x.fill();
}

/** Writes text in lines that fit maxW, growing upwards from Y. */
function wrapText(x: Ctx, text: string, maxW: number, lineH: number, X: number, Y: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (x.measureText(test).width > maxW) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  lines.push(line);
  lines.reverse().forEach((ln, i) => x.fillText(ln, X, Y - i * lineH));
}

/**
 * The real font name behind a next/font CSS variable (like --font-display),
 * so canvas drawing uses the same fonts as the page.
 */
export function fontFamily(cssVar: "--font-display" | "--font-mono"): string {
  return getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim() || "sans-serif";
}

/** Waits until the fonts the canvases draw with are loaded. */
export async function fontsForCanvas() {
  await Promise.all([
    document.fonts.load(`500 42px ${fontFamily("--font-display")}`),
    document.fonts.load(`500 26px ${fontFamily("--font-mono")}`),
  ]).catch(() => {});
}

/** Wraps a canvas as a three.js texture, with correct colours and sharp angled viewing. */
export function canvasTexture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * A flat rectangle with rounded corners, for poster cards.
 * Its texture coordinates are remapped to 0..1 so an image fills it exactly.
 */
export function roundedPlane(w: number, h: number, r: number): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 10);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  return g;
}

/** STAND-IN poster (512×768): colour glows, a dark fade, the film's kind and title. */
export function posterTexture(film: Film): THREE.CanvasTexture {
  const [c, x] = makeCanvas(512, 768);
  const [a, b, base] = film.colors;
  x.fillStyle = base;
  x.fillRect(0, 0, 512, 768);
  blob(x, 380, 140, 460, a);
  blob(x, 60, 680, 380, b);
  const shade = x.createLinearGradient(0, 380, 0, 768);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,.72)");
  x.fillStyle = shade;
  x.fillRect(0, 0, 512, 768);
  x.fillStyle = "rgba(255,255,255,.75)";
  x.font = `500 20px ${fontFamily("--font-mono")}`;
  x.fillText(film.kind, 40, 64);
  x.fillStyle = "#fff";
  x.font = `500 42px ${fontFamily("--font-display")}`;
  wrapText(x, film.title, 430, 52, 40, 716);
  return canvasTexture(c);
}

/** STAND-IN film frame (512×320): a sky, a glow and two ridges, like a landscape still. */
export function frameTexture(film: Film, seed: number): THREE.CanvasTexture {
  const [c, x] = makeCanvas(512, 320);
  const [a, b, base] = film.colors;
  const sky = x.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, base);
  sky.addColorStop(1, a);
  x.fillStyle = sky;
  x.fillRect(0, 0, 512, 320);
  blob(x, 120 + ((seed * 37) % 280), 90, 200, b);
  ridge(x, 512, 320, 230, 50, seed, "rgba(0,0,0,.45)");
  ridge(x, 512, 320, 270, 36, seed + 3, "rgba(0,0,0,.7)");
  x.fillStyle = "rgba(255,255,255,.85)";
  x.font = `500 16px ${fontFamily("--font-mono")}`;
  x.fillText(film.title.toUpperCase(), 20, 300);
  return canvasTexture(c);
}

/** STAND-IN moving "footage" (960×540) for the liquid showcase, redrawn each frame. */
export function drawClip(x: Ctx, film: Film, time: number, i: number) {
  const W = 960;
  const H = 540;
  const [a, b, base] = film.colors;
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, base);
  sky.addColorStop(0.6, a);
  sky.addColorStop(1, "#050505");
  x.fillStyle = sky;
  x.fillRect(0, 0, W, H);
  blob(x, 620 + Math.sin(time * 0.2 + i) * 120, 170 + Math.cos(time * 0.15) * 30, 360, b);
  blob(x, 200 + Math.cos(time * 0.17 + i) * 90, 120, 260, "rgba(255,240,210,.35)");
  for (let r = 0; r < 4; r++) ridge(x, W, H, 330 + r * 55, 80 - r * 12, i * 3 + r * 1.7 + time * 0.02 * (r + 1), `rgba(0,0,0,${0.3 + r * 0.18})`);
}
