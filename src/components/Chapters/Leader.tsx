"use client";
/*
  Leader: the film-leader countdown (3, 2, 1) before the picture starts.

  Plays once per browser session on the homepage (rules in lib/intro.ts).
  Click or tap to skip. When it ends it calls markLeaderDone(), which
  tells the hero to "go live" (start the torch and the light beam).

  The countdown itself is pure CSS animation (Leader.module.css).
*/
import { useEffect } from "react";
import { LEADER_SECONDS, markLeaderDone, useLeaderDone } from "@/lib/intro";
import styles from "./Leader.module.css";

export default function Leader({ startsOnHome }: { startsOnHome: boolean }) {
  const done = useLeaderDone(startsOnHome);

  // End automatically when the countdown's 3.4 seconds are up.
  useEffect(() => {
    if (done) return;
    const timer = window.setTimeout(markLeaderDone, LEADER_SECONDS * 1000 + 100);
    return () => window.clearTimeout(timer);
  }, [done]);

  // Only the homepage renders it at all. In the browser it disappears
  // straight away if it shouldn't play this visit.
  if (!startsOnHome || done) return null;

  return (
    <div className={styles.leader} aria-hidden="true" onClick={markLeaderDone}>
      <div className={styles.dial}>
        <div className={styles.sweep} />
        <div className={styles.ring} />
        <b className={styles.n3}>3</b>
        <b className={styles.n2}>2</b>
        <b className={styles.n1}>1</b>
      </div>
      <small>Click to skip</small>
    </div>
  );
}
