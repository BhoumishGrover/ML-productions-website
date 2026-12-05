"use client";
/*
  Forms: two large glass shapes floating along the flight path, a knot
  and a faceted gem, slowly turning. Pure atmosphere, around the About chapters.
*/
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import Glass from "./Glass";
import { motionTime } from "@/lib/motion";

export default function Forms() {
  const knot = useRef<Mesh>(null);
  const gem = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const t = motionTime(clock.elapsedTime); // slowed with "Reduce Motion"
    knot.current?.rotation.set(t * 0.15, t * 0.2, 0);
    gem.current?.rotation.set(t * 0.3, t * 0.2, 0);
  });

  return (
    <>
      <mesh ref={knot} position={[-3.8, 1.4, -31]}>
        <torusKnotGeometry args={[1, 0.3, 200, 36]} />
        <Glass tint="#ffd0a8" irid={1} />
      </mesh>
      <mesh ref={gem} position={[4, -1.6, -40]}>
        <icosahedronGeometry args={[1.2, 0]} />
        <Glass tint="#c8e6ff" irid={0.6} />
      </mesh>
    </>
  );
}
