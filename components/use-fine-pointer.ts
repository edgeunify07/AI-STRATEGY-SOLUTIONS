"use client";

import { useEffect, useState } from "react";

/**
 * True on a wide screen driven by a hovering pointer — the only place the
 * hover-driven 3D scenes and the inertial scroll earn their cost.
 *
 * Phones get the static versions instead: the scenes can never play without a
 * hover, and the shared full-screen `<View>` canvas they share misreports its
 * own rectangle on iOS while the browser's URL bar slides in and out, which
 * leaves each scene drawn away from its card.
 *
 * Starts false so the server's markup and the first client paint agree.
 */
export function useFinePointer() {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)");
    const sync = () => setFine(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return fine;
}
