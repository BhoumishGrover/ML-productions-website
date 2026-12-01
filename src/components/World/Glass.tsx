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

  This is the most expensive material on the site to draw. The
  performance system (next step) will swap it for a cheaper look on weak
  devices.
*/
type Props = {
  tint?: string;
  irid?: number;
  attenuationDistance?: number;
  envMapIntensity?: number;
};

export default function Glass({ tint = "#ffffff", irid = 0.6, attenuationDistance = 2.4, envMapIntensity = 1 }: Props) {
  return (
    <meshPhysicalMaterial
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
