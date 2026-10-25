"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { cn } from "@/lib/utils";

/** Card that tips toward the cursor and lifts slightly on hover. */
export function Tilt({
  children,
  className,
  max = 7,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    const rotX = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" });
    const rotY = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" });
    const lift = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const glare = el.querySelector<HTMLElement>("[data-glare]");

    const onMove = (event: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      rotY((px - 0.5) * max * 2);
      rotX((0.5 - py) * max * 2);
      lift(-6);
      if (glare) {
        glare.style.opacity = "1";
        glare.style.background = `radial-gradient(260px circle at ${px * 100}% ${py * 100}%, var(--glow), transparent 70%)`;
      }
    };
    const onLeave = () => {
      rotX(0);
      rotY(0);
      lift(0);
      if (glare) glare.style.opacity = "0";
    };

    gsap.set(el, { transformPerspective: 900, transformStyle: "preserve-3d" });
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      gsap.killTweensOf(el);
    };
  }, [max]);

  return (
    <div ref={ref} className={cn("relative will-change-transform", className)}>
      {children}
      <span
        data-glare
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300"
      />
    </div>
  );
}
