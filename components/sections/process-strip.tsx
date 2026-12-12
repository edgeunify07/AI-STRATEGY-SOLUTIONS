"use client";

/**
 * Process strip for service pages — replaces the old draggable 3D model.
 * Inspired by modern AI-tool landing pages (bold headline, numbered nodes on
 * a connected rail, cards below) but rebuilt in our own brand system: the
 * active step auto-cycles while in view, a pulse travels the rail, and
 * hovering/clicking any step pauses on it. Works for any step count.
 */

import * as React from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Reveal, RevealHeading } from "@/components/reveal";
import type { WorkflowStep } from "@/components/three/WorkflowScene";
import { cn } from "@/lib/utils";

const CYCLE_MS = 2100;

export function ProcessStrip({
  steps,
  eyebrow = "The process",
  title,
  description,
  tint,
  className = "",
}: {
  steps: WorkflowStep[];
  eyebrow?: string;
  title: string;
  description: string;
  tint?: string;
  className?: string;
}) {
  const sectionRef = React.useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: "-80px" });
  const reduced = useReducedMotion();
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (!inView || paused || reduced) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % steps.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [inView, paused, reduced, steps.length]);

  const progress = reduced || steps.length < 2 ? 100 : (active / (steps.length - 1)) * 100;
  const railInset = 100 / (steps.length * 2); // node centres: 1/(2n) … (2n-1)/(2n)
  const span = 100 - railInset * 2;

  return (
    <section
      ref={sectionRef}
      className={cn("relative overflow-hidden border-t border-border py-20 sm:py-28", className)}
      style={tint ? ({ "--tint": tint } as React.CSSProperties) : undefined}
    >
      <div className="rule-grid pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[var(--glow)] blur-[130px]" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <RevealHeading className="display mt-5 text-4xl leading-[1.08] sm:text-5xl">{title}</RevealHeading>
          <p className="mt-4 text-muted-foreground">{description}</p>
        </Reveal>

        {/* ——— desktop track ——— */}
        <Reveal delay={0.08} className="relative mt-16 hidden md:block">
          {/* base rail */}
          <div
            className="absolute top-7 h-px bg-border"
            style={{ left: `${railInset}%`, right: `${railInset}%` }}
            aria-hidden
          />
          {/* travelled rail */}
          <motion.div
            className="absolute top-7 h-px bg-gradient-to-r from-primary via-accent to-primary shadow-[0_0_12px_var(--primary)]"
            style={{ left: `${railInset}%` }}
            animate={{ width: `${(progress / 100) * span}%` }}
            transition={{ duration: reduced ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
          />
          {/* travelling pulse */}
          {!reduced && steps.length > 1 && (
            <motion.span
              className="absolute top-7 z-10 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_16px_3px_var(--primary)]"
              animate={{ left: `${railInset + (progress / 100) * span}%` }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden
            />
          )}

          <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0,1fr))` }}>
            {steps.map((step, i) => {
              const state = reduced || i < active ? "done" : i === active ? "current" : "next";
              return (
                <li key={step.label}>
                  <button
                    type="button"
                    onMouseEnter={() => {
                      setActive(i);
                      setPaused(true);
                    }}
                    onMouseLeave={() => setPaused(false)}
                    onFocus={() => {
                      setActive(i);
                      setPaused(true);
                    }}
                    onBlur={() => setPaused(false)}
                    onClick={() => setActive(i)}
                    aria-current={state === "current" ? "step" : undefined}
                    className="group flex w-full flex-col items-center gap-3 outline-none"
                  >
                    <span className="relative grid size-14 place-items-center">
                      {state === "current" && !reduced && (
                        <motion.span
                          className="absolute inset-0 rounded-full border border-primary/60"
                          animate={{ scale: [1, 1.55], opacity: [0.7, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                          aria-hidden
                        />
                      )}
                      <motion.span
                        animate={state === "current" ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                        transition={
                          state === "current" && !reduced
                            ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
                            : { duration: 0.3 }
                        }
                        className={cn(
                          "grid size-14 place-items-center rounded-2xl border font-display text-lg transition-colors duration-500",
                          state === "done" && "border-primary bg-primary text-primary-foreground",
                          state === "current" &&
                            "border-primary bg-primary/10 text-primary shadow-[0_0_28px_-4px_var(--primary)]",
                          state === "next" &&
                            "border-slate-200 bg-slate-50 text-slate-400 group-hover:border-primary/50 group-hover:text-foreground dark:border-white/10 dark:bg-[#111111] dark:text-white/50 dark:group-hover:border-white/30 dark:group-hover:text-white",
                        )}
                      >
                        {state === "done" ? <Check className="size-5" /> : String(i + 1).padStart(2, "0")}
                      </motion.span>
                    </span>
                    <span
                      className={cn(
                        "text-center font-mono text-[0.65rem] uppercase tracking-[0.18em] transition-colors duration-500",
                        state === "next" ? "text-muted-foreground" : "text-primary",
                      )}
                    >
                      {step.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* detail cards */}
          <div
            className="mt-8 grid gap-3"
            style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0,1fr))` }}
          >
            {steps.map((step, i) => {
              const current = reduced || i === active;
              return (
                <motion.button
                  key={step.label}
                  type="button"
                  onMouseEnter={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  onMouseLeave={() => setPaused(false)}
                  onFocus={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  onBlur={() => setPaused(false)}
                  onClick={() => setActive(i)}
                  animate={current ? { y: -4, opacity: 1 } : { y: 4, opacity: 0.55 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "h-full rounded-3xl border p-4 text-left transition-[border-color,box-shadow] duration-500",
                    current
                      ? "bold-card bold-blue shadow-[0_20px_44px_-20px_rgba(2,6,23,0.5)]"
                      : "glass-card opacity-70 hover:opacity-100",
                  )}
                >
                  <p className={cn("font-mono text-[0.62rem] uppercase tracking-wider", current ? "text-white/70" : "text-primary")}>
                    Step {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className={cn("mt-1.5 text-sm font-semibold leading-snug", current ? "bold-title" : "glass-title")}>{step.label}</h3>
                  <p className={cn("mt-1.5 text-xs leading-relaxed", current ? "bold-sub" : "glass-body")}>{step.detail}</p>
                  {current && (
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: reduced ? 0 : CYCLE_MS / 1000, ease: "linear" }}
                      className="mt-3 block h-0.5 origin-left rounded-full bg-white"
                      aria-hidden
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </Reveal>

        {/* ——— mobile track ——— */}
        <div className="relative mt-12 md:hidden">
          <div className="absolute bottom-2 left-6 top-2 w-px bg-border" aria-hidden />
          <motion.div
            className="absolute left-6 top-2 w-px bg-gradient-to-b from-primary to-accent shadow-[0_0_12px_var(--primary)]"
            animate={{ height: `${progress * 0.92}%` }}
            transition={{ duration: reduced ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
          />
          <ol className="relative space-y-3">
            {steps.map((step, i) => {
              const state = reduced || i < active ? "done" : i === active ? "current" : "next";
              return (
                <motion.li
                  key={step.label}
                  initial={{ opacity: 0, x: -18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                >
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    className={cn(
                      "flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors duration-500",
                      state === "current"
                        ? "bold-card bold-blue border-white/40"
                        : "glass-card opacity-80",
                    )}
                  >
                    <span
                      className={cn(
                        "relative z-10 grid size-12 shrink-0 place-items-center rounded-xl border font-display transition-colors duration-500",
                        state === "done" && "border-primary bg-primary text-primary-foreground",
                        state === "current" &&
                          "border-primary bg-primary/10 text-primary shadow-[0_0_24px_-4px_var(--primary)]",
                        state === "next" &&
                          "border-slate-200 bg-slate-50 text-slate-400 dark:border-white/10 dark:bg-[#111111] dark:text-white/50",
                      )}
                    >
                      {state === "done" ? <Check className="size-4.5" /> : String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block font-semibold">{step.label}</span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">{step.detail}</span>
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
