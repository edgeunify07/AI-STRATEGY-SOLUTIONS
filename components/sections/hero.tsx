"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Magnetic } from "@/components/magnetic";
import { useIsDark } from "@/components/use-is-dark";
import { SERVICES } from "@/lib/services";
import type { StageState } from "@/components/three/CubeFieldScene";
import { cn } from "@/lib/utils";

const CubeFieldScene = dynamic(() => import("@/components/three/CubeFieldScene"), { ssr: false });

/** how long each service cube stays lit before the next one takes over */
const CYCLE_MS = 3600;

/**
 * Landing section: one viewport tall and in normal flow, so the page scrolls away
 * from it as usual. The cube field sits behind the copy; its lit cube cycles on a
 * timer, and hovering a service chip or a cube takes it over.
 */
export function Hero() {
  const { dark, mounted } = useIsDark();
  const router = useRouter();
  const section = useRef<HTMLElement>(null);
  const state = useRef<StageState>({ progress: 0, active: 0, hovered: null, core: false });
  const [active, setActive] = useState(0);
  const [tip, setTip] = useState<{ region: number; x: number; y: number } | null>(null);

  // the lit cube advances on its own unless something is being pointed at
  useEffect(() => {
    const id = window.setInterval(() => {
      if (state.current.hovered !== null) return;
      setActive((current) => {
        const next = (current + 1) % SERVICES.length;
        state.current.active = next;
        return next;
      });
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, []);

  // the board turns a little as the hero scrolls out of view
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = section.current;
      if (!el) return;
      const travel = el.offsetHeight || 1;
      state.current.progress = Math.min(1, Math.max(0, window.scrollY / travel));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const point = useCallback((index: number | null) => {
    state.current.hovered = index;
    if (index !== null) {
      state.current.active = index;
      setActive(index);
    }
  }, []);

  const handleHover = useCallback(
    (region: number | null, x: number, y: number) => {
      point(region);
      setTip(region === null ? null : { region, x, y });
    },
    [point],
  );

  return (
    <section ref={section} className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden">
      {/* the field, and a click on a lit cube opens that service */}
      <div
        className="absolute inset-0"
        onClick={() => {
          const index = state.current.hovered;
          if (index !== null) router.push(`/services/${SERVICES[index].slug}`);
        }}
      >
        {mounted && (
          <CubeFieldScene dark={dark} state={state} regions={SERVICES.length} onHover={handleHover} />
        )}
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background from-32% via-background/60 via-56% to-transparent to-82% md:bg-gradient-to-r md:from-22% md:via-background/40 md:via-42% md:to-60%" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background to-transparent" />
      {/* a phone stacks the copy over the field instead of beside it, so the top
          of the field is dimmed harder to keep the headline readable */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-background via-background/80 to-transparent md:hidden" />

      {tip && (
        <div
          className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-[130%] rounded-md border border-border bg-background/90 px-3 py-2 shadow-lg backdrop-blur-sm"
          style={{ left: tip.x, top: tip.y }}
        >
          <p className="eyebrow text-[0.6rem] text-muted-foreground">
            Service {String(tip.region + 1).padStart(2, "0")}
          </p>
          <p className="mt-0.5 font-display text-sm">{SERVICES[tip.region].name}</p>
          <p className="mt-0.5 text-[11px] text-primary">Open →</p>
        </div>
      )}

      <div className="pointer-events-none relative mx-auto w-full max-w-6xl px-5 pt-10 pb-24 sm:px-8">
        <div className="pointer-events-auto max-w-2xl">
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
                  Book a call <ArrowRight />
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
        </div>
      </div>

      {/* service chips: hovering one lights its cube, clicking opens the service */}
      <div className="pointer-events-auto absolute inset-x-5 bottom-6 sm:inset-x-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:[mask-image:none] [mask-image:linear-gradient(90deg,#000_88%,transparent)]">
          {SERVICES.map((service, i) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              onMouseEnter={() => point(i)}
              onMouseLeave={() => point(null)}
              onFocus={() => point(i)}
              onBlur={() => point(null)}
              className={cn(
                "group flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all duration-300",
                active === i
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border bg-background/70 text-muted-foreground backdrop-blur-sm hover:border-primary/40 hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full transition-colors duration-300",
                  active === i ? "bg-primary" : "bg-muted-foreground/40 group-hover:bg-primary",
                )}
              />
              {service.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
