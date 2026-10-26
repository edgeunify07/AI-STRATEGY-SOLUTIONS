"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { useIsDark } from "@/components/use-is-dark";
import type { RoadmapState } from "@/components/three/RoadmapScene";
import { cn } from "@/lib/utils";

const RoadmapScene = dynamic(() => import("@/components/three/RoadmapScene"), { ssr: false });

export type RoadmapStage = { label: string; body: string; tags: string[] };

const HEADER = 200; // px reserved for the heading
const FOOTER = 115;
/**
 * Vertical distance between stages. Wide screens alternate the labels left and
 * right of the line, so they can sit close together; a narrow screen stacks them
 * in one column and needs room for the taller, wrapped text.
 */
const STEP_WIDE = 158;
const STEP_NARROW = 250;

/**
 * A neon line that draws itself down the page as you scroll, passing through each
 * stage of the pipeline. The 3D line and the DOM labels share one pixel grid, so
 * they stay locked together at any scroll position.
 */
export function WorkflowRoadmap({
  eyebrow,
  title,
  description,
  stages,
}: {
  eyebrow: string;
  title: string;
  description: string;
  stages: RoadmapStage[];
}) {
  const { dark, mounted } = useIsDark();
  const section = useRef<HTMLElement>(null);
  const state = useRef<RoadmapState>({ offset: 0, tip: 0 });
  const [width, setWidth] = useState(0);
  const [viewport, setViewport] = useState(800);
  const [reached, setReached] = useState(-1);

  const narrow = width > 0 && width < 760;
  const step = narrow ? STEP_NARROW : STEP_WIDE;
  const height = HEADER + stages.length * step + FOOTER;

  // stage positions in section pixels; alternate sides on wide screens
  const layout = useMemo(() => {
    const centre = width / 2;
    const amplitude = narrow ? 0 : Math.min(150, width * 0.13);
    const spine = narrow ? 28 : centre;
    return stages.map((_, i) => {
      const y = HEADER + i * step + step / 2;
      const side = i % 2 === 0 ? -1 : 1;
      return { x: spine + side * amplitude, y, side };
    });
  }, [stages, width, narrow, step]);

  const anchors = useMemo<[number, number][]>(() => {
    if (!width) return [];
    const spine = narrow ? 28 : width / 2;
    return [
      [spine, HEADER - 45],
      ...layout.map((p) => [p.x, p.y] as [number, number]),
      [spine, height - 30],
    ];
  }, [layout, width, narrow, height]);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const measure = () => {
      setWidth(el.clientWidth);
      setViewport(window.innerHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = section.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const vh = window.innerHeight;
      const scrolled = window.scrollY - top;
      state.current.offset = Math.max(0, Math.min(height - vh, scrolled));
      // the line's head rides 62% of the way down the viewport
      state.current.tip = scrolled + vh * 0.62;
      const next = layout.reduce((acc, p, i) => (state.current.tip >= p.y ? i : acc), -1);
      setReached((current) => (current === next ? current : next));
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
  }, [height, layout]);

  return (
    <section ref={section} className="relative border-t border-border" style={{ height }}>
      {/* the neon, sticky to the viewport while the section scrolls past */}
      <div className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 w-full" style={{ height: viewport }}>
          {mounted && width > 0 && anchors.length > 0 && (
            <RoadmapScene dark={dark} state={state} anchors={anchors} width={width} />
          )}
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className={cn("pt-16", narrow ? "pl-10" : "mx-auto max-w-2xl text-center")}>
          <Eyebrow className={narrow ? "" : "justify-center"}>{eyebrow}</Eyebrow>
          <h2 className="display mt-4 text-3xl sm:text-4xl">{title}</h2>
          <p className="mt-3 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>

      {stages.map((stage, i) => {
        const p = layout[i];
        if (!p) return null;
        const live = i <= reached;
        const current = i === reached;
        // wide: the label sits on the outside of each bend, clear of the line; narrow: right of the spine
        const outside = p.side > 0;
        const style: React.CSSProperties = narrow
          ? { top: p.y, left: 56, right: 20, transform: "translateY(-50%)" }
          : outside
            ? { top: p.y, left: p.x + 44, width: 300, transform: "translateY(-50%)" }
            : { top: p.y, right: width - p.x + 44, width: 300, transform: "translateY(-50%)", textAlign: "right" };

        return (
          <div
            key={stage.label}
            className={cn(
              "absolute transition-all duration-700 ease-out",
              live ? "opacity-100" : "translate-y-4 opacity-25",
            )}
            style={style}
          >
            <p className={cn("eyebrow text-[0.62rem]", live ? "text-primary" : "text-muted-foreground")}>
              Stage {String(i + 1).padStart(2, "0")}
            </p>
            <h3 className="display mt-1.5 text-2xl">{stage.label}</h3>
            <p className="mt-2 text-[0.8rem] leading-relaxed text-muted-foreground">{stage.body}</p>
            <div className={cn("mt-3 flex flex-wrap gap-1.5", !narrow && p.side < 0 && "justify-end")}>
              {stage.tags.map((tag, t) => (
                <span
                  key={tag}
                  className={cn(
                    "rounded-md border px-2.5 py-1 font-mono text-[0.7rem] transition-all duration-500",
                    live
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border text-muted-foreground",
                    current && "shadow-[0_0_24px_-6px_var(--primary)]",
                  )}
                  style={{ transitionDelay: live ? `${t * 60}ms` : "0ms" }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
