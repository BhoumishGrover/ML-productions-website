"use client";
/*
  Pills: glossy pills, balls and donuts that fall in and pile up on the
  floor at the very bottom of the site, driven by real physics (Matter.js).

  It isn't a chapter of its own. It's a layer inside the Contact chapter
  (see Contact.tsx), sitting behind the viewfinder, so the pieces land
  on the bottom edge of the whole page. They drop the first time Contact
  scrolls into view.

  - Mouse: drag them around. Moving the cursor through them pushes them
    aside, like petals on water.
  - Touch: tap to blast nearby pieces into the air. (Dragging would fight
    with scrolling on phones.)
  - Scrolling fast while they're on screen kicks the bottom ones upward.

  How it works:
  - Matter.js simulates invisible bodies (circles and rounded rectangles)
    with gravity, bouncing and friction, plus three invisible walls (floor,
    left, right) around this layer.
  - Each frame, we copy every body's position and rotation onto its HTML
    element with a CSS transform. So what you see are normal styled
    <div>s, moved by the physics.
  - The simulation only runs while the layer is on screen.
*/
import { useEffect, useRef } from "react";
import Matter from "matter-js";
import { motion, hasFinePointer, prefersReducedMotion } from "@/lib/motion";
import styles from "./Pills.module.css";

/* Colour sets: highlight, main, shadow. */
const PALETTE = {
  gold: ["#f5d489", "#c9a95a", "#6d5524"],
  cream: ["#fffaf0", "#ede6d6", "#a89f8a"],
  coral: ["#ffb39e", "#e8735a", "#8a3726"],
  teal: ["#8ff0e2", "#2bb3a3", "#0e5c54"],
  violet: ["#c9b8ff", "#8b6cf0", "#3d2a8a"],
  rose: ["#ffb3cc", "#e05a8b", "#7a2346"],
} as const;

type Kind = "pill" | "ball" | "donut";
const PIECES: readonly [Kind, string, keyof typeof PALETTE][] = [
  ["pill", "Financing", "gold"], ["ball", "", "coral"], ["pill", "Global", "cream"], ["donut", "", "gold"],
  ["pill", "Action!", "coral"], ["ball", "", "teal"], ["pill", "VFX", "violet"], ["pill", "Film", "rose"],
  ["donut", "", "teal"], ["pill", "Studios", "teal"], ["ball", "25+", "gold"], ["pill", "Partners", "cream"],
  ["ball", "", "violet"], ["pill", "Vendors", "gold"], ["donut", "", "rose"], ["pill", "Packaging", "violet"],
  ["ball", "", "cream"], ["pill", "Rescue", "rose"],
];

export default function Pills() {
  const playground = useRef<HTMLDivElement>(null);
  const pieceEls = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const pg = playground.current!;
    const fine = hasFinePointer();
    const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint } = Matter;

    const engine = Engine.create({ gravity: { x: 0, y: 1 } });
    let W = pg.clientWidth;
    let H = pg.clientHeight;
    const k = Math.max(0.6, Math.min(1.1, W / 1300)); // scale pieces to screen width

    // Create one physics body per piece and size its HTML element to match.
    const items = PIECES.map(([kind, label], i) => {
      const el = pieceEls.current[i]!;
      const x = W * (0.3 + Math.random() * 0.65);
      const y = -120 - i * 80; // start above the layer, staggered
      const opts = { restitution: 0.5, friction: 0.3, frictionAir: 0.014, density: 0.002 };
      let body: Matter.Body, w: number, h: number;
      if (kind !== "pill") {
        const r = (label ? 60 : 36 + ((i * 13) % 30)) * k;
        w = h = r * 2;
        body = Bodies.circle(x, y, r, opts);
        if (label) el.style.fontSize = `${r * 0.5}px`;
      } else {
        h = 70 * k;
        w = (label.length * 27 + 60) * k;
        body = Bodies.rectangle(x, y, w, h, { ...opts, chamfer: { radius: h / 2 } });
        el.style.fontSize = `${h * 0.36}px`;
      }
      Body.setAngle(body, (Math.random() - 0.5) * 1.2);
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      return { el, body, w, h, i };
    });

    // Invisible walls: floor, left, right. Rebuilt whenever this layer
    // changes size (window resize, or the Contact chapter growing as
    // fonts load).
    let walls: Matter.Body[] = [];
    const buildWalls = () => {
      W = pg.clientWidth;
      H = pg.clientHeight;
      if (walls.length) Composite.remove(engine.world, walls);
      const T = 400;
      walls = [
        Bodies.rectangle(W / 2, H + T / 2 - 4, W * 3, T, { isStatic: true }),
        Bodies.rectangle(-T / 2, H / 2, T, H * 4, { isStatic: true }),
        Bodies.rectangle(W + T / 2, H / 2, T, H * 4, { isStatic: true }),
      ];
      Composite.add(engine.world, walls);
    };
    buildWalls();
    const sizeWatch = new ResizeObserver(buildWalls);
    sizeWatch.observe(pg);

    // Drop the pieces in the first time Contact comes into view; run only while visible.
    let dropped = false;
    let running = false;
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([entry]) => {
        running = entry.isIntersecting;
        if (entry.isIntersecting && !dropped) {
          dropped = true;
          items.forEach((it) => timers.push(window.setTimeout(() => Composite.add(engine.world, it.body), prefersReducedMotion() ? 0 : it.i * 90)));
        }
      },
      { threshold: 0.3 },
    );
    io.observe(pg);

    // Mouse: drag pieces. Touch: tap to blast.
    let mouse: Matter.Mouse | null = null;
    const onTap = (e: PointerEvent) => {
      const r = pg.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      items.forEach(({ body }) => {
        const dx = body.position.x - px;
        const dy = body.position.y - py;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 340) Body.setVelocity(body, { x: (dx / d) * (20 - d / 20), y: (dy / d) * (20 - d / 20) - 6 });
      });
    };
    if (fine) {
      mouse = Mouse.create(pg);
      // Matter.js normally swallows the mouse wheel, which would block scrolling. Undo that.
      const m = mouse as Matter.Mouse & { mousewheel: EventListener; element: HTMLElement };
      ["mousewheel", "DOMMouseScroll", "wheel"].forEach((ev) => m.element.removeEventListener(ev, m.mousewheel));
      Composite.add(engine.world, MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } as Matter.IConstraintDefinition }));
    } else {
      pg.addEventListener("pointerdown", onTap);
    }

    // The cursor pushes pieces out of its way. Faster movement = bigger push.
    let lx = 0;
    let ly = 0;
    const onMove = (e: PointerEvent) => {
      const r = pg.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const speed = Math.min(40, Math.hypot(px - lx, py - ly));
      lx = px;
      ly = py;
      items.forEach(({ body }) => {
        const dx = body.position.x - px;
        const dy = body.position.y - py;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 130) Body.applyForce(body, body.position, { x: (dx / d) * 0.0009 * speed * body.mass, y: ((dy / d) * 0.0009 * speed - 0.0004) * body.mass });
      });
    };
    pg.addEventListener("pointermove", onMove);

    // Scrolling fast kicks the bottom pieces up (at most every 0.6s).
    let lastKick = 0;
    const kick = (v: number) =>
      items.forEach(({ body }) => {
        if (body.position.y > H * 0.5)
          Body.setVelocity(body, { x: body.velocity.x + (Math.random() - 0.5) * 4, y: -Math.min(16, Math.abs(v) * 0.8) * (0.6 + Math.random() * 0.6) });
      });

    /*
      The loop: advance the physics in steps that are ALWAYS the same
      length, then move each HTML element to match its body.

      Why always the same: Matter.js scales each body's speed by the ratio
      between this step's length and the previous one's. The prototype ran
      a short "leftover" step after the full ones (e.g. 16.66ms then 0.3ms),
      so the next full step multiplied speeds by up to ~50x and pieces were
      flung thousands of pixels away. Now leftover time is carried into
      the next frame instead.

      STEP is 1/60 s, the step length the prototype's pushes, blasts and
      kicks were tuned for. (On 120Hz screens the physics moves every
      other frame; once the pile settles that's invisible.)
    */
    const STEP = 1000 / 60;
    let acc = 0;
    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const elapsed = Math.min(50, now - last); // cap, so a hidden tab doesn't run seconds of physics at once
      last = now;
      if (running) {
        if (Math.abs(motion.vel) > 14 && now - lastKick > 600) {
          kick(motion.vel);
          lastKick = now;
        }
        acc += elapsed;
        while (acc >= STEP) {
          Engine.update(engine, STEP);
          acc -= STEP;
        }
        for (const it of items) {
          const p = it.body.position;
          // Safety net: a piece flung hard enough can tunnel through a wall.
          // If one escapes the playground, drop it back in from the top.
          if (p.x < -200 || p.x > W + 200 || p.y > H + 400) {
            Body.setPosition(it.body, { x: W * (0.3 + Math.random() * 0.4), y: -100 });
            Body.setVelocity(it.body, { x: 0, y: 0 });
          }
          it.el.style.transform = `translate(${p.x - it.w / 2}px,${p.y - it.h / 2}px) rotate(${it.body.angle}rad)`;
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    // Clean-up when the component leaves the page.
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      io.disconnect();
      sizeWatch.disconnect();
      pg.removeEventListener("pointermove", onMove);
      pg.removeEventListener("pointerdown", onTap);
      if (mouse) Mouse.clearSourceEvents(mouse);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, []);

  return (
    <div ref={playground} className={styles.pg} aria-hidden="true" data-interactive>
      {PIECES.map(([kind, label, colour], i) => {
        const [hi, col, lo] = PALETTE[colour];
        return (
          <div
            key={i}
            ref={(el) => {
              pieceEls.current[i] = el;
            }}
            className={`${styles.piece} ${styles[kind]}`}
            style={{ "--hi": hi, "--col": col, "--lo": lo } as React.CSSProperties}
          >
            {label}
          </div>
        );
      })}
    </div>
  );
}
