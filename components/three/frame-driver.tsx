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
 *
 * Timing note: under `frameloop="never"` R3F derives its delta from the timestamp
 * passed here, treating it as *seconds* (`delta = timestamp - clock.elapsedTime`).
 * GSAP's ticker reports seconds, so it is forwarded unchanged. The clock is also
 * re-synced after any gap — the first frame, or returning from off screen — so
 * that gap does not arrive as one enormous delta and jump every animation forward.
 */
export function FrameDriver({ alwaysVisible = false }: { alwaysVisible?: boolean }) {
  const advance = useThree((state) => state.advance);
  const clock = useThree((state) => state.clock);
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    const tracked = canvas.parentElement ?? canvas;
    let onScreen = true;
    let resync = true;

    const observer = alwaysVisible
      ? null
      : new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), {
          rootMargin: "150px",
        });
    observer?.observe(tracked);

    const tick = (time: number) => {
      if (!onScreen) {
        resync = true;
        return;
      }
      if (resync) {
        // pretend one ordinary frame has passed, not the whole gap
        clock.elapsedTime = time - 1 / 60;
        resync = false;
      }
      advance(time);
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      observer?.disconnect();
    };
  }, [advance, clock, gl, alwaysVisible]);

  return null;
}
