"use client";
/*
  Environment: the lighting of the 3D world.

  1. Reflections: three.js's RoomEnvironment is a virtual softly-lit studio.
     We bake it into an "environment map" that shiny and glass surfaces
     reflect. Without it, the glass would look flat and dark.
  2. Lights (values from prototype 07):
     - hemisphere: warm light from above, deep violet from below
     - directional: a strong key light from the top right, like the sun
     - point: a warm golden glow near the hero's reel
*/
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export default function Environment() {
  const gl = useThree((s) => s.gl);
  const get = useThree((s) => s.get);

  useEffect(() => {
    // PMREM prepares the studio for fast, blurry-to-sharp reflections.
    const pmrem = new PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const scene = get().scene;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, get]);

  return (
    <>
      <hemisphereLight args={["#ffe8c4", "#14101e", 1.1]} />
      <directionalLight color="#fff1d6" intensity={2.4} position={[4, 7, 8]} />
      <pointLight color="#ffc46b" intensity={70} distance={34} position={[3, 3, 2]} />
    </>
  );
}
