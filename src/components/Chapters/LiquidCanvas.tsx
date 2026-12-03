"use client";
/*
  LiquidCanvas: the WebGL part of the liquid showcase.

  A second, small React Three Fiber canvas (separate from the World) that
  draws one full-screen rectangle with a custom SHADER: a tiny program that
  runs on the graphics chip once per pixel, every frame.

  What the shader does, per pixel:
  1. Builds a swirling "noise" pattern (fbm = layered noise) that slowly moves.
  2. Uses it to push the picture's pixels sideways (the liquid warp).
     How hard depends on `amp`, which rises with scroll speed and pointer speed.
  3. Reads red, green and blue from slightly different spots (the colour split).
  4. Blends from clip A to clip B with a ragged, noisy edge as you scroll
     between them.
  5. Adds a soft dark vignette and a little film grain.

  STAND-IN footage: animated drawings (art.ts drawClip). For real clips,
  each canvas texture becomes `new THREE.VideoTexture(videoElement)`, and
  the shader stays exactly the same.
*/
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FILMS, SHOWCASE } from "@/content/films";
import { motion, prefersReducedMotion } from "@/lib/motion";
import { gsap } from "@/lib/gsap";
import { makeCanvas, canvasTexture, drawClip } from "../World/art";
import Warmup from "../World/Warmup";

type Labels = {
  kind: RefObject<HTMLSpanElement | null>;
  title: RefObject<HTMLHeadingElement | null>;
  count: RefObject<HTMLSpanElement | null>;
};

type Props = {
  visible: boolean;
  section: RefObject<HTMLElement | null>;
  wrap: RefObject<HTMLDivElement | null>;
  labels: Labels;
};

export default function LiquidCanvas({ visible, section, wrap, labels }: Props) {
  return (
    <Canvas
      // "never" pauses drawing entirely while the chapter is off screen.
      frameloop={visible ? "always" : "never"}
      dpr={[1, 1.5]}
      gl={{ antialias: false }}
      aria-hidden="true"
    >
      <LiquidPlane section={section} wrap={wrap} labels={labels} />
      {/* Compiles the liquid effect early, so it doesn't stutter the first time it appears. */}
      <Warmup />
    </Canvas>
  );
}

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0); // fill the screen, no camera needed
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tA, tB;  // the two clips being blended
  uniform float m;           // blend amount, 0 = clip A, 1 = clip B
  uniform float amp;         // warp strength
  uniform float t;           // time in seconds
  uniform vec2 res;          // canvas size in pixels

  // Pseudo-random number from a position.
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // Smooth "value noise".
  float n(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
  }
  // Five layers of noise, each finer and fainter: organic, cloudy patterns.
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * n(p); p = p * 2.02 + vec2(1.3, 7.1); a *= 0.5; }
    return v;
  }
  // Sample red, green and blue at slightly different spots: the colour split.
  vec3 samp(sampler2D s, vec2 u, float c) {
    return vec3(texture2D(s, u + vec2(c, 0.0)).r, texture2D(s, u).g, texture2D(s, u - vec2(c, 0.0)).b);
  }

  void main() {
    // Cover the screen with a 16:9 picture without stretching it.
    float ra = res.x / res.y, ia = 16.0 / 9.0;
    vec2 k = ra > ia ? vec2(1.0, ia / ra) : vec2(ra / ia, 1.0);
    vec2 uv = (vUv - 0.5) * k + 0.5;

    // Extra warp in the middle of a transition between clips.
    float bump = sin(clamp(m, 0.0, 1.0) * 3.14159);
    float a = clamp(amp + bump * 1.1, 0.0, 2.0);

    // Two layers of moving noise, the second distorted by the first ("domain warping").
    vec2 q = uv * vec2(2.2, 3.4);
    vec2 w = vec2(fbm(q + vec2(t * 0.12, 0.0)), fbm(q * 1.3 + vec2(4.7, t * 0.1))) - 0.5;
    vec2 w2 = vec2(fbm(q * 2.0 + w * 3.0 + t * 0.05), fbm(q * 2.0 + w * 3.0 + vec2(3.1, 1.7))) - 0.5;
    vec2 d = (w * 0.6 + w2) * a * vec2(0.09, 0.16);
    float c = a * 0.006;

    vec3 A = samp(tA, uv + d, c), B = samp(tB, uv - d * 0.8, c);
    float mm = smoothstep(0.15, 0.85, m + (fbm(uv * 3.0 + t * 0.1) - 0.5) * 0.7 * bump);
    vec3 col = mix(A, B, mm);

    col *= 1.0 - 0.35 * dot(vUv - 0.5, vUv - 0.5) * 2.0;  // vignette
    col += (h(gl_FragCoord.xy + t) - 0.5) * 0.03;          // grain
    gl_FragColor = vec4(col, 1.0);
  }
`;

function LiquidPlane({ section, wrap, labels }: Omit<Props, "visible">) {
  // One drawing canvas + texture per clip. useMemo creates them once.
  const clips = useMemo(
    () =>
      SHOWCASE.map((s) => {
        const [c, x] = makeCanvas(960, 540);
        return { x, tex: canvasTexture(c), film: FILMS[s.film] };
      }),
    [],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          tA: { value: clips[0].tex },
          tB: { value: clips[1].tex },
          m: { value: 0 },
          amp: { value: 0 },
          t: { value: 0 },
          res: { value: new THREE.Vector2(1, 1) },
        },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
      }),
    [clips],
  );

  // Free graphics memory when this leaves the page.
  useEffect(
    () => () => {
      material.dispose();
      clips.forEach((c) => c.tex.dispose());
    },
    [material, clips],
  );

  // Pointer speed over the showcase adds extra warp.
  const pointerAmp = useRef(0);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let lx = 0;
    let ly = 0;
    const onMove = (e: PointerEvent) => {
      pointerAmp.current = Math.min(1, pointerAmp.current + Math.hypot(e.clientX - lx, e.clientY - ly) * 0.004);
      lx = e.clientX;
      ly = e.clientY;
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, [wrap]);

  const amp = useRef(0);
  const shown = useRef(-1);

  useFrame((state) => {
    const sec = section.current;
    if (!sec) return;
    const r = sec.getBoundingClientRect();
    const vh = window.innerHeight;

    // Tell the World it can pause while this fills the screen.
    motion.showcaseCovering = r.top <= 0 && r.bottom >= vh;

    // Progress through the chapter (0 → 1) decides which pair of clips and how far blended.
    const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
    const f = p * (SHOWCASE.length - 1);
    const i = Math.min(SHOWCASE.length - 2, Math.floor(f));
    const local = f - i;
    const m = Math.min(1, Math.max(0, (local - 0.3) / 0.4)); // hold each clip, then blend in the middle

    amp.current += (Math.min(1.4, Math.abs(motion.vel) * 0.05) - amp.current) * 0.08;
    pointerAmp.current *= 0.94;
    const time = state.clock.elapsedTime;

    const u = material.uniforms;
    u.tA.value = clips[i].tex;
    u.tB.value = clips[i + 1].tex;
    u.m.value = m;
    u.amp.value = prefersReducedMotion() ? 0 : amp.current + pointerAmp.current;
    u.t.value = time;
    u.res.value.set(state.size.width, state.size.height);

    // Redraw the two visible stand-in clips.
    drawClip(clips[i].x, clips[i].film, time, i);
    clips[i].tex.needsUpdate = true;
    drawClip(clips[i + 1].x, clips[i + 1].film, time, i + 1);
    clips[i + 1].tex.needsUpdate = true;

    // Update the caption when the visible clip changes, with a blur-up title.
    const show = m < 0.5 ? i : i + 1;
    if (show !== shown.current) {
      shown.current = show;
      const s = SHOWCASE[show];
      if (labels.kind.current) labels.kind.current.textContent = s.caption;
      if (labels.count.current) labels.count.current.textContent = `0${show + 1} / 0${SHOWCASE.length}`;
      const title = labels.title.current;
      if (title) {
        title.textContent = s.title;
        if (!prefersReducedMotion())
          gsap.fromTo(title, { yPercent: 60, opacity: 0, filter: "blur(10px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out" });
      }
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
