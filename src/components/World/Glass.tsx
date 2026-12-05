"use client";
/*
  Glass: the physical glass material used by the reel, pebbles, floating
  forms and the sun's halo.

  MeshPhysicalMaterial simulates real glass:
  - transmission: light passes through (1 = fully see-through)
  - thickness + ior: how much the glass bends what's behind it (refraction)
  - attenuationColor/Distance: the glass's own tint, deeper in thicker parts
  - iridescence: the oily rainbow sheen at grazing angles
  - clearcoat: an extra glossy layer on top
  It reflects the studio environment (see Environment.tsx).

  This is the most expensive material on the site to draw (refraction
  needs an extra picture of the scene behind it every frame). At quality
  level 3 and lighter (lib/quality.ts), it fades over half a second to a
  cheaper look: plain see-through tinted glass with the same reflections
  and sheen, but without the bending of what's behind it. With every glass
  at that look, three.js skips the extra picture entirely.
*/
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, type MeshPhysicalMaterial } from "three";
import { getQuality } from "@/lib/quality";

const WHITE = new Color("#ffffff");
type Props = {
  tint?: string;
  irid?: number;
  attenuationDistance?: number;
  envMapIntensity?: number;
};

export default function Glass({ tint = "#ffffff", irid = 0.6, attenuationDistance = 2.4, envMapIntensity = 1 }: Props) {
  const mat = useRef<MeshPhysicalMaterial>(null);
  const tinted = useMemo(() => new Color(tint), [tint]);

  // Fade from real glass (transmission 1) to the cheap look (0). Down only, like the ladder.
  useFrame((_, dt) => {
    const m = mat.current;
    if (!m || getQuality() < 3 || m.transmission === 0) return;
    if (!m.transparent) {
      m.transparent = true; // plain see-through instead of refraction
      m.depthWrite = false;
      m.needsUpdate = true;
    }
    m.transmission = Math.max(0, m.transmission - dt * 2);
    const k = 1 - m.transmission; // 0 → 1 over the fade
    m.opacity = 1 - k * 0.7;
    m.color.lerpColors(WHITE, tinted, k);
    m.envMapIntensity = envMapIntensity * (1 + k * 1.5); // brighter reflections keep the glassy edges
  });

  return (
    <meshPhysicalMaterial
      ref={mat}
      color="#ffffff"
      transmission={1}
      roughness={0.06}
      thickness={1.4}
      ior={1.45}
      iridescence={irid}
      iridescenceIOR={1.3}
      attenuationColor={tint}
      attenuationDistance={attenuationDistance}
      clearcoat={1}
      clearcoatRoughness={0.05}
      envMapIntensity={envMapIntensity}
    />
  );
}
