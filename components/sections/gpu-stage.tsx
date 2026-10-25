"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, MousePointerClick } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Magnetic } from "@/components/magnetic";
import { ServiceIcon } from "@/components/service-icon";
import { useIsDark } from "@/components/use-is-dark";
import { SERVICES } from "@/lib/services";
import type { StageState } from "@/components/three/CubeFieldScene";
import { cn } from "@/lib/utils";

const CubeFieldScene = dynamic(() => import("@/components/three/CubeFieldScene"), { ssr: false });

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
  const state = useRef<StageState>({ progress: 0, active: 0, hovered: null, core: false });
  const [segment, setSegment] = useState(0);
  const [tip, setTip] = useState<{ region: number; x: number; y: number } | null>(null);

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
    const offsetInStage = index === 0 ? 0 : viewport * INTRO_VH + viewport * STEP_VH * (index - 0.5);
    const target = el.offsetTop + offsetInStage;
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(target, { duration: 1.2 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  }, []);

  /** the core steps the tour forward; after the last service it carries on down the page */
  const advance = useCallback(() => {
    const el = wrapper.current;
    if (!el) return;
    if (segment < SEGMENTS - 1) {
      goToSegment(segment + 1);
      return;
    }
    const target = el.offsetTop + el.offsetHeight;
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(target, { duration: 1.2 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  }, [segment, goToSegment]);

  const handleHover = useCallback((region: number | null, x: number, y: number) => {
    setTip((current) => {
      if (region === null) return null;
      if (current && current.region === region && Math.abs(current.x - x) < 2 && Math.abs(current.y - y) < 2)
        return current;
      return { region, x, y };
    });
  }, []);

  return (
    <section
      ref={wrapper}
      style={{ height: `${100 + INTRO_VH * 100 + SERVICES.length * STEP_VH * 100}vh` }}
      className="relative"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* the silicon and the core above it */}
        {/* clicks resolve from what the scene reports under the pointer */}
        <div
          className="absolute inset-0"
          onClick={() => {
            const { hovered, core } = state.current;
            if (hovered !== null) goToSegment(hovered + 1);
            else if (core) advance();
          }}
        >
          {mounted && (
            <CubeFieldScene dark={dark} state={state} regions={SERVICES.length} onHover={handleHover} />
          )}
        </div>

        {/* readable field for the copy */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background from-32% via-background/60 via-56% to-transparent to-82% md:bg-gradient-to-r md:from-22% md:via-background/40 md:via-42% md:to-60%" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />

        {/* die tooltip */}
        {tip && (
          <div
            className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-[130%] rounded-md border border-border bg-background/90 px-3 py-2 shadow-lg backdrop-blur-sm"
            style={{ left: tip.x, top: tip.y }}
          >
            <p className="eyebrow text-[0.6rem] text-muted-foreground">
              Core {String(tip.region + 1).padStart(2, "0")}
            </p>
            <p className="mt-0.5 font-display text-sm">{SERVICES[tip.region].name}</p>
            <p className="mt-0.5 text-[11px] text-primary">Click to run →</p>
          </div>
        )}

        <div className="pointer-events-none relative mx-auto flex h-full max-w-6xl flex-col justify-end px-5 pb-28 pt-16 sm:px-8 md:justify-center md:pb-0">
          {/* intro copy */}
          <div
            inert={segment !== 0}
            className={cn(
              "max-w-2xl transition-all duration-700 ease-out",
              segment === 0
                ? "pointer-events-auto translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-6 opacity-0",
            )}
          >
            <Eyebrow>AI Agents, Voice, and Process Automation</Eyebrow>
            <h1 className="display mt-5 max-w-[19ch] text-[2.15rem] sm:text-6xl md:mt-6 lg:text-[3.5rem]">
              Intelligent Automation, Engineered for Business.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground md:mt-6 md:text-lg">
              We design, deploy, and run the chatbots, voice agents, and automated workflows your
              operations depend on—connected to your systems and measured against your numbers.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-9">
              <Magnetic>
                <Button asChild size="lg">
                  <Link href="/contact">
                    Talk to an expert <ArrowRight />
                  </Link>
                </Button>
              </Magnetic>
              <Magnetic strength={0.22}>
                <Button asChild size="lg" variant="outline">
                  <Link href="/services">
                    Explore services <ArrowRight />
                  </Link>
                </Button>
              </Magnetic>
            </div>
            <p className="mt-10 hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
              <MousePointerClick className="size-4" />
              Scroll to run each service—or click a lit cube.
            </p>
          </div>

          {/* one panel per service, stacked in the same place */}
          <div className="absolute inset-x-5 bottom-[7.5rem] max-w-lg sm:inset-x-8 md:bottom-auto md:top-[21%]">
            {SERVICES.map((service, i) => {
              const isActive = segment === i + 1;
              return (
                <div
                  key={service.slug}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={cn(
                    "absolute inset-x-0 bottom-0 transition-all duration-700 ease-out md:bottom-auto md:top-0",
                    isActive
                      ? "pointer-events-auto translate-y-0 opacity-100 blur-0"
                      : "pointer-events-none translate-y-8 opacity-0 blur-[3px]",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-md bg-primary text-primary-foreground">
                      <ServiceIcon name={service.icon} className="size-5" />
                    </span>
                    <span className="eyebrow text-muted-foreground">
                      Core {String(i + 1).padStart(2, "0")} / {String(SERVICES.length).padStart(2, "0")}
                    </span>
                  </div>

                  <h2 className="display mt-4 text-[2rem] sm:text-5xl md:mt-5">{service.name}.</h2>
                  <p className="mt-4 text-muted-foreground">{service.short}</p>

                  <ul className="mt-6 hidden space-y-2 sm:block">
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
                      Explore {service.name} <ArrowRight />
                    </Link>
                  </Button>
                </div>
              );
            })}
          </div>

          {/* rail: shows where you are, previews on hover, jumps on click */}
          <div className="pointer-events-auto absolute bottom-8 left-5 right-5 sm:left-8 sm:right-8">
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
