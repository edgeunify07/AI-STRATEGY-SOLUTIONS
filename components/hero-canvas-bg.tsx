"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Hero background (theme-aware, animated, cursor-reactive):
 * · LIGHT mode — Avvyren-style blue gradient: deep sapphire at the top
 *   melting into a bright azure glow at the bottom edge with a curved
 *   horizon line. The gradient itself drifts slowly (breathing, not
 *   spinning) and a soft glow follows the cursor; the starfield shifts a
 *   few pixels for parallax.
 * · DARK mode — pure black with a faint twinkling starfield, a slow halo
 *   breath and the same cursor-following glow (fainter), matched to the
 *   xtract reference.
 * Pure CSS gradients + a rAF-lerped cursor tracker — no copied assets.
 */
export function HeroCanvasBg() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hero = root.parentElement;
    let raf = 0;
    let tx = 50;
    let ty = 42;
    let cx = 50;
    let cy = 42;

    const onMove = (e: MouseEvent) => {
      // Track against the viewport height too: the fixed header sits above
      // the hero section's box, so the glow must keep following the cursor
      // even when it is over the header strip.
      const rect = hero?.getBoundingClientRect();
      const height = rect && rect.height > 0 ? rect.height : window.innerHeight;
      const top = rect ? rect.top : 0;
      tx = ((e.clientX / Math.max(1, window.innerWidth)) * 100);
      ty = ((e.clientY - top) / height) * 100;
      tx = Math.min(100, Math.max(0, tx));
      ty = Math.min(100, Math.max(0, ty));
    };

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      root.style.setProperty("--mx", `${cx}%`);
      root.style.setProperty("--my", `${cy}%`);
      root.style.setProperty("--px", `${(cx - 50) / 50}`);
      root.style.setProperty("--py", `${(cy - 50) / 50}`);
      // Mirror the same values onto <html> so the transparent fixed header
      // can render the exact same cursor glow behind its own strip.
      const doc = document.documentElement;
      doc.style.setProperty("--mx", `${cx}%`);
      doc.style.setProperty("--my", `${cy}%`);
      raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
      style={{ "--mx": "50%", "--my": "42%", "--px": "0", "--py": "0" } as CSSProperties}
    >
      {/* base: bright azure in light mode, pure black in dark mode */}
      <div className="absolute inset-0 bg-[#0a5fe0]" />
      <div className="absolute inset-0 bg-black opacity-0 dark:opacity-100" />

      {/* LIGHT: sapphire top → bright azure bottom glow (Avvyren), drifting
          slowly like a slow breathe — never spinning away */}
      <div className="hero-blue-gradient absolute inset-0 bg-[linear-gradient(180deg,#04122e_0%,#062a63_26%,#0847a8_52%,#0a6cff_78%,#3d9bff_100%)] dark:opacity-0" />
      <div className="hero-blue-glow absolute inset-x-[-10%] bottom-[-32%] h-[62%] rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(147,197,253,0.85),rgba(59,130,246,0.35)_55%,transparent_78%)] blur-2xl dark:opacity-0" />
      {/* horizon curve highlight near the bottom edge */}
      <div className="absolute inset-x-[6%] bottom-[7%] h-px bg-gradient-to-r from-transparent via-sky-200/70 to-transparent dark:opacity-0" />

      {/* dark-mode-only soft halo behind the headline (slow breath) */}
      <div className="hero-horizon absolute left-1/2 top-[14%] h-[58%] w-[88%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.13),rgba(255,255,255,0.05)_45%,transparent_72%)] opacity-0 blur-2xl dark:opacity-100" />
      <div className="absolute -left-[10%] bottom-[-25%] h-[60%] w-[55%] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05),transparent_70%)] opacity-0 blur-3xl dark:opacity-100" />

      {/* faint starfield — shifts a few px opposite the cursor (parallax) */}
      <div
        className="absolute inset-[-2%] opacity-50 [background-image:radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1.4px),radial-gradient(rgba(255,255,255,0.28)_1px,transparent_1.2px)] [background-position:0_0,37px_53px] [background-size:131px_131px,211px_211px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_42%,black,transparent_78%)] dark:opacity-60"
        style={{ transform: "translate3d(calc(var(--px) * -8px), calc(var(--py) * -6px), 0)" }}
      />
      <div
        className="hero-stars absolute inset-[-2%] opacity-35 [background-image:radial-gradient(rgba(255,255,255,0.75)_1.2px,transparent_1.6px)] [background-size:97px_97px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,black,transparent_75%)] dark:opacity-40"
        style={{ transform: "translate3d(calc(var(--px) * -14px), calc(var(--py) * -10px), 0)" }}
      />

      {/* cursor-follow glow — the only thing that moves, glued to the pointer */}
      <div className="absolute inset-0 [background:radial-gradient(520px_circle_at_var(--mx)_var(--my),rgba(255,255,255,0.20),transparent_65%)] dark:[background:radial-gradient(520px_circle_at_var(--mx)_var(--my),rgba(255,255,255,0.09),transparent_65%)]" />

      {/* film grain */}
      <div className="hero-grain absolute inset-0 opacity-[0.3] mix-blend-overlay dark:opacity-[0.5]" />

      {/* legibility scrims */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#04122e]/70 to-transparent dark:from-black/85" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0a6cff]/60 via-transparent to-transparent dark:from-black/90 dark:via-black/40" />
    </div>
  );
}
