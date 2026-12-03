"use client";
/*
  Warmup: gets the graphics chip ready for every 3D object up front, so
  nothing stutters the first time it scrolls into view.

  The problem it solves: three.js prepares an object for the graphics chip
  lazily, the first time it's actually drawn. Two slow jobs happen then:
  - compiling its material (turning the material into a small program
    the chip runs, called a "shader"), and
  - uploading its pictures (textures) into the chip's memory.
  On a first visit that happened mid-scroll, when the poster ring or the
  glass forms first appeared, freezing the page for a frame (~140 ms in
  testing).

  What it does: once the canvas fonts are ready and the poster images have
  downloaded, it compiles every material in the scene and uploads every
  texture. On the homepage this runs while the 3, 2, 1
  countdown is playing, so the wait is hidden.

  Drop <Warmup /> inside any <Canvas>. It draws nothing.
*/
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import type { Material, Mesh, Texture } from "three";
import { fontsForCanvas } from "./art";
import { texturesSettled } from "./textures";

const isTexture = (v: unknown): v is Texture => !!v && (v as Texture).isTexture === true;

export default function Warmup() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      // The clapperboard paints its picture once the fonts load, and the
      // floating posters and ring wait for their images to download; then
      // React adds them to the scene. Wait for all that, plus a short moment
      // so those updates have landed.
      await fontsForCanvas();
      await texturesSettled();
      await new Promise((r) => setTimeout(r, 250));
      if (cancelled) return;

      // 1. Compile every material. compileAsync lets the chip work in the
      //    background where the browser supports it, instead of blocking.
      await gl.compileAsync(scene, camera);
      if (cancelled) return;

      // 2. Upload every texture: material pictures (map, normalMap, ...),
      //    custom shader inputs (uniforms), and the scene's background and
      //    reflections.
      const textures = new Set<Texture>();
      const collect = (m: Material) => {
        for (const value of Object.values(m)) if (isTexture(value)) textures.add(value);
        const uniforms = (m as Material & { uniforms?: Record<string, { value: unknown }> }).uniforms;
        if (uniforms) for (const u of Object.values(uniforms)) if (isTexture(u.value)) textures.add(u.value);
      };
      scene.traverse((obj) => {
        const material = (obj as Mesh).material;
        if (Array.isArray(material)) material.forEach(collect);
        else if (material) collect(material);
      });
      if (isTexture(scene.background)) textures.add(scene.background);
      if (isTexture(scene.environment)) textures.add(scene.environment);
      textures.forEach((t) => gl.initTexture(t));
    })();

    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera]);

  return null;
}
