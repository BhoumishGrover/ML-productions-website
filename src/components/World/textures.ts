/*
  textures.ts: loads poster images as 3D textures, once each.

  The floating posters and the ring both use the posters' small 3D copies
  (see texturePath in content/projects.ts). Loading goes through here so
  an image used by both is downloaded and sent to the graphics chip only
  once.

  texturesSettled() lets the Warmup wait until every requested texture
  has arrived, so it can prepare them before anyone scrolls to them.
*/
import * as THREE from "three";

const cache = new Map<string, Promise<THREE.Texture>>();
const loader = new THREE.TextureLoader();

/** Loads one image as a texture (or returns the one already loading). */
export function loadTexture(url: string): Promise<THREE.Texture> {
  let p = cache.get(url);
  if (!p) {
    p = loader.loadAsync(url).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace; // the image's colours, as-is
      t.anisotropy = 8; // stays sharp when seen at an angle
      return t;
    });
    cache.set(url, p);
  }
  return p;
}

/** Resolves once every texture requested so far has loaded (or failed). */
export async function texturesSettled() {
  await Promise.allSettled([...cache.values()]);
}
