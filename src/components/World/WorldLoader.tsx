"use client";
/*
  WorldLoader: loads the 3D world separately, after the page appears.

  three.js and React Three Fiber are large (several hundred KB). With
  next/dynamic and ssr: false:
  - the server doesn't try to render the 3D (there's no graphics chip on a server)
  - the 3D code downloads as its own file, AFTER the text and layout show,
    so the first paint is fast and the world fades in a moment later

  next/dynamic with ssr: false is only allowed inside a Client Component,
  which is why this small wrapper exists. layout.tsx (a Server Component)
  renders <WorldLoader /> instead of <World /> directly.
*/
import dynamic from "next/dynamic";

const World = dynamic(() => import("./World"), { ssr: false });

export default function WorldLoader() {
  return <World />;
}
