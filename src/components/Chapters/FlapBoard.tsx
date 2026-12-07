"use client";
/*
  FlapBoard: the studio logos as an airport-style split-flap board, inside
  the Collaborations chapter. The point is to show at a glance how many
  studios Michelle has worked with: once it settles, every logo is visible.

  What happens:
  - Arrival: the first time the board scrolls into view, every tile
    clatters through other studios' logos and lands on its own, in a wave
    from the top-left. The counter above rolls up to 24 as tiles land.
  - Then: every few seconds a couple of random tiles flip to show the
    studio's name, then flip back to the logo.
  - Mouse: hovering a tile flips it to the name; moving off flips it back.
  - Touch: tapping a tile shows the name for 2 seconds.
  - "Reduce Motion" on: no clattering. All logos are shown still, the
    counter reads 24, and hover/tap swap to the name without animating.

  How a flip works (the classic split-flap mechanism):
  Each tile has four half-height layers:
    top (still)    : top half of the NEXT card
    bottom (still) : bottom half of the CURRENT card
    top flap       : top half of the CURRENT card, falls forward (0° → -90°)
    bottom flap    : bottom half of the NEXT card, falls into place (90° → 0°)
  Each half shows half of a full-size "card" by clipping it, so the two
  halves line up across the hinge.

  The flipping is done directly on the page elements (not with React
  state), because there are hundreds of tiny flips and React re-rendering
  for each would be wasteful. React draws the board once; the code below
  then animates it with the browser's Web Animations API (element.animate).

  Chessboard: logos keep their own colours, so dark logos need a cream
  tile (`light`) and the rest a dark one. There are 12 of each, and a
  24-square chessboard has 12 of each at every grid width (6, 4 or 3
  columns). So each logo is placed on a square of its own colour, worked
  out separately for each width (chessOrder below) and applied with the
  CSS `order` property. While clattering, a tile only flips through logos
  of its own colour, so the pattern never breaks.

  The counter's two digits sit on opposite colours too, and swap colours
  with a flip every few seconds.
  Screen readers get a plain list of the studio names instead of the board.
*/
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import ui from "@/styles/ui.module.css";
import styles from "./FlapBoard.module.css";

export type Studio = { name: string; logo: string; light?: boolean };

/** What a tile (or counter digit) can show. */
type Face =
  | { kind: "logo"; studio: Studio }
  | { kind: "name"; studio: Studio }
  | { kind: "digit"; text: string; light: boolean }
  | { kind: "blank" };

/** Half-flip durations, in milliseconds. A full flip is two halves. */
const FAST = 55; // arrival clatter
const SLOW = 150; // name reveals, hover
const DIGIT = 70; // the counter

/* ---------- drawing a face into one half ---------- */

function paint(half: HTMLElement, face: Face) {
  const light =
    face.kind === "digit" ? face.light : (face.kind === "logo" || face.kind === "name") && !!face.studio.light;
  half.dataset.tone = light ? "light" : "dark";
  const card = half.firstElementChild as HTMLElement; // the full-size card inside the half
  if (face.kind === "logo") {
    const img = document.createElement("img");
    img.src = face.studio.logo;
    img.alt = "";
    img.draggable = false;
    card.replaceChildren(img);
  } else if (face.kind === "name" || face.kind === "digit") {
    const span = document.createElement("span");
    span.className = face.kind === "name" ? styles.name : styles.digit;
    span.textContent = face.kind === "name" ? face.studio.name : face.text;
    card.replaceChildren(span);
  } else {
    card.replaceChildren();
  }
}

/* ---------- one tile: its layers, what it shows, and a queue of flips ---------- */

class Flap {
  private topStill: HTMLElement;
  private bottomStill: HTMLElement;
  private topFlap: HTMLElement;
  private bottomFlap: HTMLElement;
  private queue: { face: Face; ms: number }[] = [];
  private running = false;
  current: Face;

  constructor(el: HTMLElement, start: Face) {
    const halves = el.querySelectorAll<HTMLElement>(`.${styles.half}`);
    [this.topStill, this.bottomStill, this.topFlap, this.bottomFlap] = Array.from(halves);
    this.current = start;
  }

  /** Show a face straight away, no animation. */
  set(face: Face) {
    this.queue = [];
    paint(this.topStill, face);
    paint(this.bottomStill, face);
    this.current = face;
  }

  /**
   * Flip through these faces in order. `replace` drops any flips still
   * waiting (e.g. moving the mouse off a tile cancels a pending name flip).
   */
  to(faces: Face[], ms: number, replace = true) {
    const steps = faces.map((face) => ({ face, ms }));
    this.queue = replace ? steps : [...this.queue, ...steps];
    if (!this.running) void this.run();
  }

  /** Waits for the current queue to finish. */
  async idle() {
    while (this.running) await new Promise((r) => setTimeout(r, 30));
  }

  private async run() {
    this.running = true;
    while (this.queue.length) {
      const { face, ms } = this.queue.shift()!;
      if (same(face, this.current)) continue; // already showing it
      if (ms === 0) this.set(face);
      else await this.flip(face, ms);
    }
    this.running = false;
  }

  private async flip(next: Face, ms: number) {
    const { topStill, bottomStill, topFlap, bottomFlap } = this;
    paint(topStill, next); // revealed behind the falling top flap
    paint(topFlap, this.current);
    paint(bottomFlap, next);
    topFlap.style.visibility = "visible";
    await topFlap.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }], {
      duration: ms,
      easing: "ease-in",
    }).finished;
    topFlap.style.visibility = "hidden";
    bottomFlap.style.visibility = "visible";
    await bottomFlap.animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0deg)" }], {
      duration: ms,
      easing: "ease-out",
    }).finished;
    paint(bottomStill, next);
    bottomFlap.style.visibility = "hidden";
    this.current = next;
  }
}

/** True if two faces show the same thing. */
const same = (a: Face, b: Face) =>
  a.kind === b.kind &&
  (a.kind === "digit"
    ? a.text === (b as typeof a).text && a.light === (b as typeof a).light
    : a.kind === "blank" || a.studio === (b as typeof a).studio);

/**
 * Chessboard placement for a grid `cols` wide: returns, for each studio,
 * its position on the board. Squares where (row + column) is even are
 * cream and take the dark logos, in list order; the others take the
 * rest. (If the counts ever differ, leftovers fill whatever is free.)
 */
function chessOrder(studios: readonly Studio[], cols: number): number[] {
  const light = studios.map((s, i) => (s.light ? i : -1)).filter((i) => i >= 0);
  const dark = studios.map((s, i) => (s.light ? -1 : i)).filter((i) => i >= 0);
  const order = new Array<number>(studios.length);
  for (let pos = 0; pos < studios.length; pos++) {
    const creamSquare = (Math.floor(pos / cols) + (pos % cols)) % 2 === 0;
    const pick = (creamSquare ? light : dark).shift() ?? (creamSquare ? dark : light).shift()!;
    order[pick] = pos;
  }
  return order;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const pad = (n: number) => String(n).padStart(2, "0");

/* ---------- the board ---------- */

/** The four layers of a tile. React renders these once, showing the tile's own logo. */
function Layers({ studio, digit, light }: { studio?: Studio; digit?: string; light?: boolean }) {
  const tone = (studio ? studio.light : light) ? "light" : "dark";
  const content = studio ? (
    // A plain <img>: these are small SVG logos, which Next's <Image> doesn't optimise anyway.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={studio.logo} alt="" draggable={false} />
  ) : (
    <span className={styles.digit}>{digit}</span>
  );
  return (
    <>
      <div className={`${styles.half} ${styles.top}`} data-tone={tone}>
        <div className={styles.card}>{content}</div>
      </div>
      <div className={`${styles.half} ${styles.bottom}`} data-tone={tone}>
        <div className={styles.card}>{content}</div>
      </div>
      <div className={`${styles.half} ${styles.top} ${styles.flap}`} data-tone={tone}>
        <div className={styles.card} />
      </div>
      <div className={`${styles.half} ${styles.bottom} ${styles.flap}`} data-tone={tone}>
        <div className={styles.card} />
      </div>
    </>
  );
}

export default function FlapBoard({ studios, label }: { studios: readonly Studio[]; label: string }) {
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = board.current!;
    const still = prefersReducedMotion();
    const total = studios.length;

    const tileEls = Array.from(root.querySelectorAll<HTMLElement>(`.${styles.tile}`));
    const tiles = tileEls.map((el, i) => new Flap(el, { kind: "logo", studio: studios[i] }));
    const digitEls = Array.from(root.querySelectorAll<HTMLElement>(`.${styles.counter} .${styles.flapBox}`));
    // Counter digits: the first on cream, the second on dark; they swap colours from time to time.
    const tones = [true, false];
    const digits = digitEls.map((el, d) => new Flap(el, { kind: "digit", text: pad(total)[d], light: tones[d] }));
    const logo = (i: number): Face => ({ kind: "logo", studio: studios[i] });
    const name = (i: number): Face => ({ kind: "name", studio: studios[i] });

    // Counter: sends each digit its value (in its current colour). A digit
    // already showing that exact face skips the flip (see Flap.run).
    let shown = total;
    const showCount = (n: number, ms: number) => {
      shown = n;
      pad(n)
        .split("")
        .forEach((ch, d) => digits[d].to([{ kind: "digit", text: ch, light: tones[d] }], ms));
    };

    // Load every logo up front, so the clatter never waits on a download.
    studios.forEach((s) => {
      const img = new Image();
      img.src = s.logo;
    });

    // Which tiles are under the mouse (idle flips leave those alone).
    const hovered = new Set<number>();
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    // Hover / tap: show the name.
    let pressedBy = "";
    const onEnter = (i: number) => (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hovered.add(i);
      tiles[i].to([name(i)], still ? 0 : SLOW);
    };
    const onLeave = (i: number) => (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hovered.delete(i);
      tiles[i].to([logo(i)], still ? 0 : SLOW);
    };
    const onDown = (e: PointerEvent) => (pressedBy = e.pointerType);
    const onClick = (i: number) => () => {
      if (pressedBy !== "touch") return; // only taps; the mouse uses hover
      tiles[i].to([name(i)], still ? 0 : SLOW);
      later(() => tiles[i].to([logo(i)], still ? 0 : SLOW), 2000);
    };
    const handlers = tileEls.map((el, i) => {
      const h = { enter: onEnter(i), leave: onLeave(i), click: onClick(i) };
      el.addEventListener("pointerenter", h.enter);
      el.addEventListener("pointerleave", h.leave);
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("click", h.click);
      return h;
    });

    if (still) {
      // Everything is already showing its logo and the counter reads the total.
      return () => {
        timers.forEach(clearTimeout);
        tileEls.forEach((el, i) => {
          el.removeEventListener("pointerenter", handlers[i].enter);
          el.removeEventListener("pointerleave", handlers[i].leave);
          el.removeEventListener("pointerdown", onDown);
          el.removeEventListener("click", handlers[i].click);
        });
      };
    }

    // Before arrival: blank tiles, counter at 00.
    tiles.forEach((t) => t.set({ kind: "blank" }));
    digits.forEach((d, i) => d.set({ kind: "digit", text: "0", light: tones[i] }));
    showCount(0, 0);

    let cancelled = false;
    let settled = false;
    let visible = false;
    // Logos grouped by tile colour, for clattering without breaking the chessboard.
    const sameTone = studios.map((s) => studios.map((o, j) => (!!o.light === !!s.light ? j : -1)).filter((j) => j >= 0));

    // Arrival: each tile clatters through a few random logos of its own
    // colour, then lands on its own. Tiles start in a wave from the
    // top-left corner. Rows and columns are measured from where the tiles
    // actually sit (the chessboard order changes with the grid width).
    const arrive = async () => {
      const rects = tileEls.map((el) => el.getBoundingClientRect());
      const tops = [...new Set(rects.map((r) => Math.round(r.top)))].sort((a, b) => a - b);
      const lefts = [...new Set(rects.map((r) => Math.round(r.left)))].sort((a, b) => a - b);
      let landed = 0;
      await Promise.all(
        tiles.map(async (tile, i) => {
          const wave = tops.indexOf(Math.round(rects[i].top)) + lefts.indexOf(Math.round(rects[i].left)); // row + column
          await wait(wave * 70);
          const flips = 3 + Math.floor(Math.random() * 5);
          const pool = sameTone[i].filter((j) => j !== i);
          const faces: Face[] = [];
          for (let k = 0; k < flips; k++) faces.push(logo(pool[Math.floor(Math.random() * pool.length)]));
          faces.push(logo(i));
          tile.to(faces, FAST);
          await tile.idle();
          if (cancelled) return;
          landed++;
          showCount(landed, DIGIT);
        }),
      );
      settled = true;
    };

    // Then: every few seconds, a couple of tiles show their name for a
    // moment, and the counter's digits swap colours.
    const shuffle = window.setInterval(() => {
      if (!settled || !visible || cancelled) return;
      tones.reverse();
      showCount(shown, SLOW);
      for (let k = 0; k < 2; k++) {
        const i = Math.floor(Math.random() * total);
        if (hovered.has(i)) continue;
        tiles[i].to([name(i)], SLOW);
        later(() => {
          if (!hovered.has(i)) tiles[i].to([logo(i)], SLOW);
        }, 2200);
      }
    }, 2800);

    let started = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !started) {
          started = true;
          void arrive();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(root);

    return () => {
      cancelled = true;
      io.disconnect();
      clearInterval(shuffle);
      timers.forEach(clearTimeout);
      tileEls.forEach((el, i) => {
        el.removeEventListener("pointerenter", handlers[i].enter);
        el.removeEventListener("pointerleave", handlers[i].leave);
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("click", handlers[i].click);
      });
    };
  }, [studios]);

  const count = String(studios.length).padStart(2, "0");
  // Each studio's chessboard position for the 6-, 4- and 3-column grids (read by the CSS).
  const orders = [6, 4, 3].map((cols) => chessOrder(studios, cols));

  return (
    <div ref={board} className={styles.board} data-interactive>
      {/* Screen readers get the plain list; the board itself is decoration. */}
      <ul className={ui.srOnly}>
        {studios.map((s) => (
          <li key={s.name}>{s.name}</li>
        ))}
      </ul>

      <div className={styles.header} aria-hidden="true">
        <div className={styles.counter}>
          {count.split("").map((d, i) => (
            <div key={i} className={styles.flapBox}>
              <Layers digit={d} light={i === 0} />
            </div>
          ))}
        </div>
        <span className={styles.label}>{label}</span>
      </div>

      <ul className={styles.grid} aria-hidden="true">
        {studios.map((s, i) => (
          <li
            key={s.name}
            className={`${styles.tile} ${styles.flapBox}`}
            style={{ "--o6": orders[0][i], "--o4": orders[1][i], "--o3": orders[2][i] } as React.CSSProperties}
          >
            <Layers studio={s} />
          </li>
        ))}
      </ul>
    </div>
  );
}
