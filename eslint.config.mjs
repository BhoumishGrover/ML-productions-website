import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  /*
    3D code: React Three Fiber's documented way to animate is to change
    three.js objects directly inside useFrame (camera.position.z = ...,
    material.uniforms.t.value = ...), because going through React state 60
    times a second would be far too slow. React's "immutability" rule flags
    exactly that, so it's switched off for the 3D files only. Everywhere
    else it stays on.
  */
  {
    files: ["src/components/World/**", "src/components/Chapters/LiquidCanvas.tsx"],
    rules: { "react-hooks/immutability": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
