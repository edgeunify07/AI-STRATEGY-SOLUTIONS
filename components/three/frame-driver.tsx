"use client";

import { useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import { useEffect } from "react";

/**
 * Drives a canvas from GSAP's ticker instead of R3F's own animation frame.
 *
 * Smooth scrolling (Lenis) applies the new scroll position on GSAP's ticker. R3F
 * normally renders on its own independent frame, so a canvas could read last
 * frame's scroll offset — anything tracking a DOM element (drei `<View>`) then
 * trails its card by a frame while scrolling, which reads as bouncing. Rendering
 * after Lenis on the same ticker keeps the two in lockstep.
 *
 * It also skips frames while the canvas is off screen, so a page with several
 * canvases only pays for the one you are looking at.
 */
export function FrameDriver({ alwaysVisible = false }: { alwaysVisible?: boolean }) {
  const advance = useThree((state) => state.advance);
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    const tracked = canvas.parentElement ?? canvas;
    let onScreen = true;

    const observer = alwaysVisible
      ? null
      : new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), {
          rootMargin: "150px",
        });
    observer?.observe(tracked);

    // GSAP reports seconds; R3F expects a millisecond timestamp
    const tick = (time: number) => {
      if (onScreen) advance(time * 1000);
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      observer?.disconnect();
    };
  }, [advance, gl, alwaysVisible]);

  return null;
}
