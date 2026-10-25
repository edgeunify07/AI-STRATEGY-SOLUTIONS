"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, MousePointerClick } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Magnetic } from "@/components/magnetic";
import { ServiceIcon } from "@/components/service-icon";
import { useIsDark } from "@/components/use-is-dark";
import { SERVICES } from "@/lib/services";
import type { StageState } from "@/components/three/GpuScene";
import { cn } from "@/lib/utils";

const GpuScene = dynamic(() => import("@/components/three/GpuScene"), { ssr: false });

/** intro panel + one panel per service */
const SEGMENTS = SERVICES.length + 1;
/** viewport fractions: how long the intro holds, and each service after it */
const INTRO_VH = 0.6;
const STEP_VH = 0.55;

/** scrolled pixels -> which panel is showing */
function segmentAt(scrolled: number, viewport: number) {
  const introPx = viewport * INTRO_VH;
  if (scrolled < introPx) return 0;
  const stepPx = viewport * STEP_VH;
  return Math.min(SEGMENTS - 1, 1 + Math.floor((scrolled - introPx) / stepPx));
}

export function GpuStage() {
  const { dark, mounted } = useIsDark();
  const wrapper = useRef<HTMLDivElement>(null);
  const state = useRef<StageState>({ progress: 0, active: 0, hovered: null });
  const [segment, setSegment] = useState(0);

  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        state.current.progress = self.progress;
        const travel = el.offsetHeight - window.innerHeight;
        const next = segmentAt(self.progress * travel, window.innerHeight);
        state.current.active = Math.max(0, next - 1);
        setSegment((current) => (current === next ? current : next));
      },
    });

    return () => trigger.kill();
  }, []);

  const goToSegment = useCallback((index: number) => {
    const el = wrapper.current;
    if (!el) return;
    const viewport = window.innerHeight;
    const offsetInStage =
      index === 0 ? 0 : viewport * INTRO_VH + viewport * STEP_VH * (index - 0.5);
    const target = el.offsetTop + offsetInStage;
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(target, { duration: 1.1 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  }, []);

  const activeService = segment > 0 ? SERVICES[segment - 1] : null;

  return (
    <section
      ref={wrapper}
      style={{ height: `${100 + INTRO_VH * 100 + SERVICES.length * STEP_VH * 100}vh` }}
      className="relative"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="rule-grid pointer-events-none absolute inset-0" />
        <div
          className="pointer-events-none absolute right-[-5%] top-[-10%] h-[620px] w-[620px] rounded-full blur-[150px] transition-opacity duration-700"
          style={{ background: "var(--glow)", opacity: segment === 0 ? 0.7 : 1 }}
        />

        {/* the board itself */}
        <div className="absolute inset-0">
          {mounted && <GpuScene dark={dark} state={state} regions={SERVICES.length} />}
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background from-32% via-background/60 via-56% to-transparent to-82% md:bg-gradient-to-r md:from-25% md:via-background/45 md:via-45% md:to-62%" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />

        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-center px-5 pt-16 sm:px-8">
          {/* intro copy */}
          <div
            inert={segment !== 0}
            className={cn(
              "max-w-xl transition-all duration-700 ease-out",
              segment === 0
                ? "pointer-events-auto translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-6 opacity-0",
            )}
          >
            <Badge variant="outline">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Agents · Voice · Automation
            </Badge>
            <h1 className="display mt-6 text-5xl leading-[1.04] sm:text-6xl lg:text-7xl">
              AI that does the work,
              <br />
              <span className="text-primary">not just the demo.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              We design, build and run intelligent chatbots, voice agents and process automation —
              wired into your real systems and measured against your real numbers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Magnetic>
                <Button asChild size="lg">
                  <Link href="/contact">
                    Start a project <ArrowRight />
                  </Link>
                </Button>
              </Magnetic>
              <Magnetic strength={0.22}>
                <Button asChild size="lg" variant="outline">
                  <Link href="/services">Explore services</Link>
                </Button>
              </Magnetic>
            </div>
            <p className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
              <MousePointerClick className="size-4" />
              Scroll — the die runs one service at a time
            </p>
          </div>

          {/* one panel per service, stacked in the same place */}
          <div className="pointer-events-none absolute inset-x-5 top-1/2 max-w-md -translate-y-1/2 sm:inset-x-8">
            {SERVICES.map((service, i) => {
              const isActive = segment === i + 1;
              return (
                <div
                  key={service.slug}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={cn(
                    "absolute inset-x-0 top-0 transition-all duration-700 ease-out",
                    isActive
                      ? "pointer-events-auto translate-y-0 opacity-100 blur-0"
                      : "pointer-events-none translate-y-8 opacity-0 blur-[3px]",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground">
                      <ServiceIcon name={service.icon} className="size-5" />
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {String(i + 1).padStart(2, "0")} / {String(SERVICES.length).padStart(2, "0")}
                    </span>
                  </div>

                  <h2 className="display mt-5 text-4xl sm:text-5xl">{service.name}</h2>
                  <p className="mt-4 text-muted-foreground">{service.short}</p>

                  <ul className="mt-6 space-y-2">
                    {service.capabilities.slice(0, 4).map((c, index) => (
                      <li
                        key={c}
                        className={cn(
                          "flex items-center gap-2.5 text-sm text-muted-foreground transition-all duration-500",
                          isActive ? "translate-x-0 opacity-100" : "translate-x-3 opacity-0",
                        )}
                        style={{ transitionDelay: isActive ? `${120 + index * 70}ms` : "0ms" }}
                      >
                        <span className="h-1 w-1 rounded-full bg-primary" />
                        {c}
                      </li>
                    ))}
                  </ul>

                  <Button asChild variant="outline" className="mt-7">
                    <Link href={`/services/${service.slug}`}>
                      Open {service.name} <ArrowRight />
                    </Link>
                  </Button>
                </div>
              );
            })}
          </div>

          {/* rail: shows where you are, and jumps you there */}
          <div className="absolute bottom-8 left-5 right-5 sm:left-8 sm:right-8">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {SERVICES.map((service, i) => {
                const isActive = segment === i + 1;
                return (
                  <button
                    key={service.slug}
                    onClick={() => goToSegment(i + 1)}
                    onMouseEnter={() => {
                      state.current.hovered = i;
                    }}
                    onMouseLeave={() => {
                      state.current.hovered = null;
                    }}
                    className={cn(
                      "group flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all duration-300",
                      isActive
                        ? "border-primary/60 bg-primary/10 text-primary"
                        : "border-border bg-background/70 text-muted-foreground backdrop-blur-sm hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full transition-colors duration-300",
                        isActive ? "bg-primary" : "bg-muted-foreground/40 group-hover:bg-primary",
                      )}
                    />
                    {service.name}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 h-px w-full bg-border">
              <div
                className="h-px bg-primary transition-[width] duration-300 ease-out"
                style={{ width: `${(segment / (SEGMENTS - 1)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
