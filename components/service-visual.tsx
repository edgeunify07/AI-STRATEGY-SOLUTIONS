"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  Bot,
  Check,
  Crosshair,
  Database,
  FileText,
  Globe,
  Loader,
  MessageSquare,
  Mic,
  Phone,
  Radar,
  Send,
  Timer,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Service } from "@/lib/services";
import { cn } from "@/lib/utils";

/**
 * Animated xtract-style visuals for the service cards — each icon gets a
 * small living "product screenshot" instead of a static mark:
 * · shield  → radar sweep hunting contacts (security testing)
 * · brain   → pulsing neural mesh (AI development)
 * · workflow→ step rows with done / running / failed badges
 * · bot     → floating chat mockup with a prompt bar
 * · voice   → live audio waveform around a phone orb
 * · app     → phone mockup with notification drop-in
 * · compass → rotating compass rose with orbiting pins
 *
 * Everything is drawn with CSS/SVG/lucide only (no copied imagery), and the
 * palette flips with the theme: graphite-on-white in light mode,
 * white-on-black in dark mode. Animations pause off-screen and respect
 * prefers-reduced-motion; hover/focus on the card also nudges them.
 */

const ease = [0.22, 1, 0.36, 1] as const;

function useCycle(length: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-40px" });
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % length), ms);
    return () => window.clearInterval(id);
  }, [inView, reduced, length, ms]);
  return { ref, step, reduced };
}

const PANEL =
  "border border-slate-200/90 bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_16px_36px_-24px_rgba(15,23,42,0.35)] dark:border-white/12 dark:bg-white/[0.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_36px_-24px_rgba(0,0,0,0.9)]";
const INK = "text-slate-800 dark:text-white";
const SUB = "text-slate-500 dark:text-white/55";
const FAINT = "text-slate-400 dark:text-white/40";

/* --------------------------------------------------------------- shield --- */

function RadarVisual() {
  const { ref, step, reduced } = useCycle(6, 1200);
  const contacts = [22, 128, 196, 268, 318];
  return (
    <div ref={ref} className="relative mx-auto size-[7.5rem]" aria-hidden>
      {[32, 54, 76].map((s) => (
        <span
          key={s}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-300/80 dark:border-white/15"
          style={{ width: s, height: s }}
        />
      ))}
      <motion.span
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, rgba(16,185,129,0.28), transparent 22%)",
        }}
        animate={{ rotate: reduced ? 0 : 360 }}
        transition={{ duration: reduced ? 0 : 5, repeat: Infinity, ease: "linear" }}
      >
        {/* sweep edge */}
        <span className="absolute left-1/2 top-0 h-1/2 w-px bg-emerald-500/70 dark:bg-emerald-300/80" />
      </motion.span>
      {contacts.map((deg, i) => {
        const lit = step === i + 1;
        const rad = (deg * Math.PI) / 180;
        const r = 34;
        return (
          <motion.span
            key={deg}
            className="absolute left-1/2 top-1/2 size-1.5 rounded-full"
            style={{
              x: Math.cos(rad) * r,
              y: Math.sin(rad) * r,
            }}
            animate={{
              scale: lit ? 1.7 : 1,
              opacity: lit ? 1 : 0.45,
              backgroundColor: lit ? "#10b981" : "rgba(100,116,139,0.6)",
            }}
            transition={{ duration: 0.4, ease }}
          />
        );
      })}
      <span className={cn(PANEL, "absolute left-1/2 top-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full")}>
        <Radar className={cn("size-4", INK)} />
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------- brain --- */

function BrainVisual() {
  const NODES: [number, number][] = [
    [26, 30], [62, 18], [98, 28],
    [30, 62], [64, 56], [96, 64],
    [44, 92], [80, 90],
  ];
  const EDGES: [number, number][] = [
    [0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 7], [5, 7], [6, 7],
  ];
  const { ref, step, reduced } = useCycle(NODES.length, 800);
  return (
    <div ref={ref} className="relative mx-auto h-[7.5rem] w-36" aria-hidden>
      <span className={cn(PANEL, "absolute inset-3 rounded-2xl")} />
      <svg viewBox="0 0 120 110" className="absolute inset-0 h-full w-full">
        {EDGES.map(([a, b], i) => (
          <motion.line
            key={i}
            x1={NODES[a][0]}
            y1={NODES[a][1]}
            x2={NODES[b][0]}
            y2={NODES[b][1]}
            strokeWidth={0.8}
            className="stroke-slate-300 dark:stroke-white/20"
            animate={{ opacity: a === step || b === step ? 1 : 0.35 }}
            transition={{ duration: 0.5 }}
          />
        ))}
        {NODES.map(([x, y], i) => (
          <motion.circle
            key={i}
            cx={x}
            cy={y}
            r={i === step ? 4 : 2.6}
            className="fill-indigo-500 dark:fill-indigo-300"
            animate={{
              opacity: i === step ? 1 : 0.5,
              r: reduced ? 2.6 : i === step ? 4 : 2.6,
            }}
            transition={{ duration: 0.45, ease }}
          />
        ))}
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------- workflow --- */

type WStep = { icon: LucideIcon; label: string; state: "done" | "running" | "failed" };

const WSTEPS: WStep[] = [
  { icon: Timer, label: "Count hours work", state: "done" },
  { icon: Database, label: "Add to CRM", state: "running" },
  { icon: FileText, label: "Send invoice", state: "failed" },
];

function WorkflowVisual() {
  const { ref, step, reduced } = useCycle(3, 1600);
  // the "running" step becomes "done" as the cycle advances, then the failed
  // row pulses when the cycle reaches it — a tiny story that loops
  return (
    <div ref={ref} className={cn(PANEL, "relative mx-auto w-[13.5rem] rounded-2xl p-4")} aria-hidden>
      {WSTEPS.map((s, i) => {
        const done = s.state === "done" || (s.state === "running" && step >= 2);
        const running = s.state === "running" && step < 2;
        const failed = s.state === "failed";
        const showBadge = done || running || failed;
        return (
          <div key={s.label} className={i > 0 ? "mt-3" : undefined}>
            <motion.div
              animate={{ opacity: failed && step < 2 ? 0.55 : 1, scale: running && !reduced ? [1, 1.015, 1] : 1 }}
              transition={running && !reduced ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
              className={cn(
                "relative flex items-center gap-2.5 rounded-xl border px-3 py-2.5",
                failed
                  ? "border-slate-200 bg-slate-50/60 dark:border-white/8 dark:bg-white/[0.02]"
                  : "border-slate-200/90 bg-white dark:border-white/12 dark:bg-white/[0.05]",
              )}
            >
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", failed ? "bg-slate-100 text-slate-400 dark:bg-white/5 dark:text-white/35" : "bg-slate-900/[0.04] dark:bg-white/8")}>
                <s.icon className={cn("size-3.5", failed ? FAINT : INK)} />
              </span>
              <span className="min-w-0">
                <span className={cn("block truncate text-[0.7rem] font-medium leading-tight", failed ? FAINT : INK)}>
                  {s.label}
                </span>
                <span className="mt-1 block h-1 w-14 rounded-full bg-slate-200 dark:bg-white/15" />
              </span>
              {showBadge && (
                <motion.span
                  key={`${s.label}-${done ? "done" : running ? "run" : "fail"}`}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35, ease }}
                  className={cn(
                    "absolute -right-2 -top-2 grid size-5 place-items-center rounded-full text-white shadow-sm",
                    done && "bg-emerald-500",
                    running && "bg-amber-500",
                    failed && "bg-red-500",
                  )}
                >
                  {done ? (
                    <Check className="size-3" />
                  ) : running ? (
                    <motion.span animate={reduced ? undefined : { rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}>
                      <Loader className="size-3" />
                    </motion.span>
                  ) : (
                    <X className="size-3" />
                  )}
                </motion.span>
              )}
            </motion.div>
            {i < WSTEPS.length - 1 && (
              <span className="mx-auto block h-3 w-px border-l border-dashed border-slate-300 dark:border-white/20" />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------- bot --- */

function ChatVisual() {
  const { ref, reduced } = useCycle(2, 2600);
  return (
    <div ref={ref} className="relative mx-auto w-[13.5rem]" aria-hidden>
      {/* blurred chat rows behind */}
      <div className={cn(PANEL, "rounded-2xl p-3.5 opacity-70")}>
        <div className="flex items-center justify-between">
          <span className={cn("flex items-center gap-1.5 text-[0.62rem] font-medium", SUB)}>
            <MessageSquare className="size-3" /> Customer
          </span>
          <span className={cn("size-1.5 rounded-full bg-emerald-500", reduced && "opacity-60")} />
        </div>
        <div className="mt-2.5 space-y-1.5">
          <span className="block h-1.5 w-4/5 rounded-full bg-slate-200 dark:bg-white/12" />
          <span className="block h-1.5 w-3/5 rounded-full bg-slate-200 dark:bg-white/12" />
          <span className="block h-1.5 w-2/3 rounded-full bg-slate-200 dark:bg-white/12" />
        </div>
      </div>

      {/* prompt bar floating in front */}
      <motion.div
        animate={reduced ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          PANEL,
          "absolute -bottom-3 left-3 right-3 flex items-center justify-between rounded-xl px-3 py-2.5",
        )}
      >
        <span className={cn("text-[0.7rem] font-medium", INK)}>Custom chat bots</span>
        <span className="grid size-6 place-items-center rounded-lg bg-slate-900 text-white dark:bg-white dark:text-black">
          <Send className="size-3" />
        </span>
      </motion.div>
      <span className={cn("mt-5 block text-center text-[0.62rem]", FAINT)}>Calista · support thread</span>
    </div>
  );
}

/* ----------------------------------------------------------------- voice --- */

function VoiceVisual() {
  const { ref, reduced } = useCycle(2, 2000);
  const bars = [0.35, 0.6, 0.45, 0.85, 0.5, 1, 0.65, 0.4, 0.8, 0.55, 0.3];
  return (
    <div ref={ref} className="relative mx-auto flex h-[7.5rem] w-56 items-center justify-center" aria-hidden>
      <div className="flex items-center gap-[3px]">
        {bars.map((h, i) => (
          <motion.span
            key={i}
            className={cn("w-[3px] rounded-full", i % 2 ? "bg-slate-400 dark:bg-white/45" : "bg-slate-600 dark:bg-white/80")}
            animate={
              reduced
                ? { height: h * 44 }
                : { height: [h * 34, h * 52, h * 38], opacity: [0.7, 1, 0.85] }
            }
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 1.5, repeat: Infinity, repeatType: "mirror", delay: i * 0.09, ease: "easeInOut" }
            }
          />
        ))}
      </div>
      <motion.span
        animate={reduced ? undefined : { scale: [1, 1.06, 1] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          PANEL,
          "absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full",
        )}
      >
        <Phone className="size-5 -rotate-12 fill-current" />
      </motion.span>
      <span className={cn("absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap text-[0.6rem]", FAINT)}>
        <Mic className="size-3" /> Live call · listening…
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------- app --- */

function AppVisual() {
  const { ref, step, reduced } = useCycle(2, 2200);
  return (
    <div ref={ref} className="relative mx-auto h-[7.5rem] w-44" aria-hidden>
      <div
        className={cn(
          PANEL,
          "absolute left-1/2 top-1/2 w-[4.4rem] -translate-x-[85%] -translate-y-1/2 rounded-[1.1rem] border-2 p-2",
        )}
      >
        <span className="mx-auto block h-1 w-6 rounded-full bg-slate-300 dark:bg-white/25" />
        <span className="mt-2 block h-1.5 w-4/5 rounded-full bg-slate-200 dark:bg-white/12" />
        <span className="mt-1.5 block h-1.5 w-3/5 rounded-full bg-slate-200 dark:bg-white/12" />
        <span className="mt-1.5 block h-7 rounded-md bg-gradient-to-br from-indigo-400/50 to-sky-400/30 dark:from-indigo-400/40 dark:to-sky-400/20" />
        <span className="mt-1.5 block h-1.5 w-2/3 rounded-full bg-slate-200 dark:bg-white/12" />
      </div>

      {/* notification card drops in, then settles */}
      <motion.div
        key={`notif-${step}`}
        initial={{ y: -18, opacity: 0, rotate: -3 }}
        animate={reduced ? { y: 0, opacity: 1 } : { y: [0, 3, 0], opacity: 1, rotate: 0 }}
        transition={{ duration: reduced ? 0 : 0.7, ease }}
        className={cn(PANEL, "absolute right-0 top-3 flex w-28 items-center gap-2 rounded-xl p-2.5")}
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-indigo-500/15 text-indigo-600 dark:bg-indigo-400/20 dark:text-indigo-200">
          <Bot className="size-3.5" />
        </span>
        <span>
          <span className={cn("block text-[0.6rem] font-semibold leading-tight", INK)}>New order</span>
          <span className={cn("block text-[0.55rem] leading-tight", SUB)}>Just now</span>
        </span>
      </motion.div>

      <span className={cn(PANEL, "absolute bottom-1 right-3 flex items-center gap-1 rounded-full px-2 py-1 text-[0.55rem] font-medium", SUB)}>
        <Globe className="size-3" /> Synced
      </span>
    </div>
  );
}

/* --------------------------------------------------------------- compass --- */

function CompassVisual() {
  const { ref, step, reduced } = useCycle(3, 1400);
  const pins: { angle: number; r: number }[] = [
    { angle: 40, r: 52 },
    { angle: 150, r: 58 },
    { angle: 250, r: 50 },
  ];
  return (
    <div ref={ref} className="relative mx-auto size-[7.5rem]" aria-hidden>
      <span className="absolute inset-0 rounded-full border border-slate-300/80 dark:border-white/15" />
      <span className="absolute inset-[18%] rounded-full border border-dashed border-slate-300 dark:border-white/20" />
      {pins.map((p, i) => {
        const rad = ((p.angle + step * 8) * Math.PI) / 180;
        const lit = step === i;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 grid size-5 place-items-center rounded-full"
            style={{ x: Math.cos(rad) * p.r, y: Math.sin(rad) * p.r }}
            animate={{ scale: lit ? 1.25 : 1, opacity: lit ? 1 : 0.55 }}
            transition={{ duration: 0.4, ease }}
          >
            <span className={cn(PANEL, "grid size-5 place-items-center rounded-full")}>
              <Crosshair className={cn("size-3", lit ? "text-indigo-500 dark:text-indigo-300" : SUB)} />
            </span>
          </motion.span>
        );
      })}
      <motion.span
        className={cn(PANEL, "absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full")}
        animate={reduced ? undefined : { rotate: [0, 6, 0, -4, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="block size-2 rounded-full bg-indigo-500 dark:bg-indigo-300" />
      </motion.span>
    </div>
  );
}

/* ------------------------------------------------------------------ root --- */

const VISUALS: Record<Service["icon"], ComponentType> = {
  shield: RadarVisual,
  brain: BrainVisual,
  workflow: WorkflowVisual,
  bot: ChatVisual,
  voice: VoiceVisual,
  app: AppVisual,
  compass: CompassVisual,
};

export function ServiceVisual({ icon }: { icon: Service["icon"] }) {
  const Visual = VISUALS[icon];
  return (
    <div className="relative overflow-hidden">
      <Visual />
    </div>
  );
}
