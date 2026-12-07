"use client";
/*
  Sun: the warm sun and its spinning glass halo at the end of the
  corridor, glowing behind the Contact chapter. It sits off to the side
  (higher and further right on desktop) so it never covers the headline.
*/
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import { isNarrow, motionTime } from "@/lib/motion";
import Glass from "./Glass";

export default function Sun() {
  const sun = useRef<Mesh>(null);
  const halo = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const t = motionTime(clock.elapsedTime); // slowed with "Reduce Motion"
    const narrow = isNarrow();
    // Desktop: pushed into the top-right corner (prototype had 9, 3.8, which sat behind the headline).
    // Phones: lower, behind the right edge of the form's frosted panel, clear of the headline.
    sun.current?.position.set(narrow ? 3.2 : 12, narrow ? -2 : 5.4, -164); // 52 deeper than the prototype, see content/sections.ts
    if (halo.current && sun.current) {
      halo.current.position.copy(sun.current.position);
      halo.current.rotation.set(t * 0.2, t * 0.3, 0);
    }
  });

  return (
    <>
      <mesh ref={sun}>
        <sphereGeometry args={[2.2, 48, 48]} />
        <meshBasicMaterial color="#ffd38a" />
      </mesh>
      <mesh ref={halo}>
        <torusGeometry args={[4, 0.5, 48, 160]} />
        <Glass tint="#ffd7a0" irid={1} />
      </mesh>
    </>
  );
}
