/*
  art.ts: drawing helpers for the 3D scene.

  - roundedPlane(): the rounded-corner card shape the posters sit on.
  - canvasTexture(), fontsForCanvas(): for pictures painted in code
    (the clapperboard).
  The posters and ring use the real poster images (see textures.ts).
*/
import * as THREE from "three";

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
