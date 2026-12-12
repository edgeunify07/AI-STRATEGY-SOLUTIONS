"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export type { Lenis };

/** Scroll the page to the top, through Lenis when it is running the scroll. */
function toTop() {
  if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
}

/**
 * Inertial scrolling, wired into GSAP's ticker so ScrollTrigger stays in sync.
 *
 * Only on devices with a wheel: a phone already has momentum scrolling of its
 * own, and running ours on top of it fights the browser and costs a frame of
 * work on every touch move.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    window.__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  // jump to top instantly on navigation, then let ScrollTrigger recalculate
  useEffect(() => {
    toTop();
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [pathname]);

  // In-page anchor links (#start-pentest, #pentest-features, …): Next's <Link>
  // intercepts the click, calls preventDefault() and only rewrites the URL hash —
  // without Lenis handling it, the page never moves. So we listen in the CAPTURE
  // phase (before React/Next handlers run), stop the router from swallowing the
  // click, and drive the scroll through Lenis ourselves.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="/#"], a[href^="#"]');
      if (!anchor) return;

      const href = anchor.getAttribute("href") ?? "";
      const hashIndex = href.indexOf("#");
      if (hashIndex === -1) return;
      const id = href.slice(hashIndex + 1);
      if (!id) return;

      // cross-page hashes (/services#x) belong to the router — only handle same-page ones
      const path = href.slice(0, hashIndex);
      if (path && path !== "/" && path !== pathname) return;

      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      event.stopPropagation();
      if (window.__lenis) {
        window.__lenis.scrollTo(target, { offset: -72, duration: 1.2 });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.history.replaceState(null, "", `#${id}`);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname]);

  // Landing directly on /#section: the browser (and the "jump to top on
  // navigation" effect above) leave you at the top. Scroll to the hash once
  // the page has painted, so shared/bookmarked anchor links actually land.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;

    const raf = window.requestAnimationFrame(() => {
      if (window.__lenis) window.__lenis.scrollTo(target, { offset: -72, immediate: true });
      else target.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pathname]);

  return null;
}
