"use client";
/*
  Showcase: chapter 8. Full-screen "footage" that bends like liquid.

  The chapter is 340% of the screen tall with a sticky full-screen layer,
  so it stays pinned while you scroll through four clips. Scrolling fast
  (or moving the pointer quickly over it) makes the picture warp harder,
  with a slight colour split at the edges.

  The WebGL drawing lives in LiquidCanvas, loaded separately (like the
  World) so three.js isn't in the first download. It only draws while
  this chapter is on screen.
*/
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import { motion } from "@/lib/motion";
import ui from "@/styles/ui.module.css";
import styles from "./Showcase.module.css";

const LiquidCanvas = dynamic(() => import("./LiquidCanvas"), { ssr: false });

export default function Showcase() {
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const kind = useRef<HTMLSpanElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  // Draw only while any part of the chapter is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (!e.isIntersecting) motion.showcaseCovering = false;
    });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} data-chapter="showcase" className={styles.showcase}>
      <div ref={wrap} className={styles.wrap} data-interactive>
        <LiquidCanvas visible={visible} section={root} wrap={wrap} labels={{ kind, title, count }} />
        <p className={`${styles.hint} ${ui.mono}`}>{SITE.showcase.hint}</p>
        <div className={styles.label}>
          <span ref={kind} className={ui.mono} />
          <h3 ref={title} />
        </div>
        <span ref={count} className={styles.count} />
      </div>
    </section>
  );
}
