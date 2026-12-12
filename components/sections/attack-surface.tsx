"use client";

/**
 * Attack-surface graph + parallel-runs panel, synced to the engine-card
 * spotlight (active engine index flows in from PentestFeatures).
 *
 * Left: internet nodes → your edge → example attack path, with an animated
 * packet travelling step 1→2→3. Right: illustrative live table of parallel
 * pentest runs with segmented phase bars that fill in real time.
 * All targets are example data — nothing leaves the browser.
 */

import * as React from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------- graph --- */

const NODES = {
  web: { x: 96, y: 52, label: "Web app", engine: 0 },
  api: { x: 96, y: 132, label: "API", engine: 0 },
  cloud: { x: 96, y: 212, label: "Cloud", engine: 0 },
  host: { x: 96, y: 292, label: "External host", engine: 1 },
  edge: { x: 320, y: 172, label: "Internal network", engine: 1 },
  dc: { x: 520, y: 84, label: "Domain controller", engine: 1 },
  plc: { x: 520, y: 292, label: "OT · PLC", engine: 1 },
} as const;

type NodeKey = keyof typeof NODES;

const EDGES: { from: NodeKey; to: NodeKey; path?: boolean; step?: number }[] = [
  { from: "web", to: "cloud" },
  { from: "api", to: "cloud" },
  { from: "web", to: "edge" },
  { from: "api", to: "edge" },
  { from: "cloud", to: "edge" },
  { from: "host", to: "edge", path: true, step: 1 },
  { from: "edge", to: "dc", path: true, step: 2 },
  { from: "dc", to: "plc", path: true, step: 3 },
  { from: "edge", to: "plc" },
];

export function AttackSurfaceGraph({ active }: { active: number }) {
  const reduced = useReducedMotion();
  const [step, setStep] = React.useState(reduced ? 3 : 1);

  // the attack packet walks 1 → 2 → 3, pauses, then restarts
  React.useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setStep((s) => (s >= 3 ? 1 : s + 1));
    }, 1500);
    return () => window.clearInterval(id);
  }, [reduced]);

  const litNodes = new Set<NodeKey>(
    Array.from({ length: step }, (_, i) => (["host", "edge", "dc"] as NodeKey[])[i]),
  );
  if (step >= 3) litNodes.add("plc");

  return (
    <svg
      viewBox="0 0 640 360"
      className="h-auto w-full"
      role="img"
      aria-label="Example attack path from an external host through the internal network to the domain controller and OT PLC"
    >
      <defs>
        <linearGradient id="asg-path" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5b8cff" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>

      {/* column headers */}
      <text x={24} y={16} className="asg-head">INTERNET</text>
      <text x={320} y={16} textAnchor="middle" className="asg-head">YOUR EDGE</text>
      <text x={616} y={16} textAnchor="end" className="asg-head">EXAMPLE ATTACK PATH</text>

      {/* edge divider */}
      <line x1="264" y1="28" x2="264" y2="336" className="asg-dash" />

      {/* edges */}
      {EDGES.map((e) => {
        const a = NODES[e.from];
        const b = NODES[e.to];
        const onPath = e.path && e.step !== undefined && e.step <= step;
        const engineLit = a.engine === active || b.engine === active;
        return (
          <motion.line
            key={`${e.from}-${e.to}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            {...(onPath
              ? {
                  stroke: "url(#asg-path)",
                  strokeWidth: 2.4,
                  initial: false,
                  animate: { opacity: 1 },
                }
              : {
                  className: "asg-edge",
                  initial: false,
                  animate: { opacity: engineLit ? 0.55 : 0.16 },
                })}
            transition={{ duration: 0.5 }}
          />
        );
      })}

      {/* step numbers */}
      <text x={196} y={252} className="asg-step">1</text>
      <text x={414} y={112} className="asg-step">2</text>
      <text x={534} y={196} className="asg-step">3</text>

      {/* travelling packet */}
      {!reduced && <Packet step={step} />}

      {/* nodes */}
      {(Object.keys(NODES) as NodeKey[]).map((key) => {
        const n = NODES[key];
        const lit = litNodes.has(key) || n.engine === active;
        const isPath = litNodes.has(key);
        return (
          <g key={key}>
            <motion.rect
              x={n.x - 7}
              y={n.y - 7}
              width={14}
              height={14}
              rx={2}
              initial={false}
              animate={{
                fillOpacity: isPath ? 1 : lit ? 0.55 : 0,
                scale: isPath ? 1.15 : 1,
              }}
              style={{ transformOrigin: `${n.x}px ${n.y}px` }}
              transition={{ duration: 0.5 }}
              className={cn("asg-node", isPath ? "asg-node-path" : lit ? "asg-node-lit" : "asg-node-idle")}
            />
            <text
              x={key === "dc" || key === "plc" ? n.x + 16 : n.x - 16}
              y={n.y + 4}
              textAnchor={key === "dc" || key === "plc" ? "start" : "end"}
              className={cn("asg-label", isPath && "asg-label-lit")}
            >
              {n.label}
            </text>
          </g>
        );
      })}

      <text x={320} y={352} textAnchor="middle" className="asg-foot">
        Each step proven, then re-run before the report.
      </text>
    </svg>
  );
}

function Packet({ step }: { step: number }) {
  const route: [number, number][] = [
    [NODES.host.x, NODES.host.y],
    [NODES.edge.x, NODES.edge.y],
    [NODES.dc.x, NODES.dc.y],
    [NODES.plc.x, NODES.plc.y],
  ];
  const from = route[step - 1];
  const to = route[step];
  if (!from || !to) return null;
  return (
    <motion.circle
      r={4}
      fill="#5b8cff"
      style={{ filter: "drop-shadow(0 0 6px #5b8cff)" }}
      initial={{ cx: from[0], cy: from[1] }}
      animate={{ cx: to[0], cy: to[1] }}
      transition={{ duration: 1.1, ease: [0.45, 0, 0.2, 1] }}
    />
  );
}

/* ------------------------------------------------------ runs panel --- */

type Run = {
  target: string;
  engine: number; // 0 web/api/cloud · 1 network · 2 offline
  // phase progress 0..4 (recon, active, escalation, discovery[-report])
  phase: number;
  speed: number; // ms per phase tick
};

const RUNS: Run[] = [
  { target: "shopfront.example.com", engine: 0, phase: 3, speed: 2600 },
  { target: "app.shopfront.example.com", engine: 0, phase: 1, speed: 2200 },
  { target: "api.freightlane.example.com", engine: 0, phase: 2, speed: 2400 },
  { target: "10.24.0.0/24", engine: 1, phase: 0, speed: 2800 },
  { target: "plant-edge.local", engine: 1, phase: 4, speed: 2000 },
  { target: "vpn.gateway.example.com", engine: 1, phase: 1, speed: 2300 },
  { target: "vault-host (offline)", engine: 2, phase: 0, speed: 3000 },
  { target: "portal.carehub.example.com", engine: 2, phase: 2, speed: 2500 },
];

const PHASES = ["Recon", "Active", "Escalation", "Verify"] as const;
const PHASE_OF = (p: number) =>
  p >= 4 ? "Done" : p === 3 ? "Discovery" : p === 2 ? "Escalation" : p === 1 ? "Active" : "Recon";

export function ParallelRuns({ active }: { active: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const reduced = useReducedMotion();
  const [ticks, setTicks] = React.useState(0);

  React.useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setTicks((t) => t + 1), 900);
    return () => window.clearInterval(id);
  }, [inView, reduced]);

  const phaseOf = (run: Run) => {
    if (reduced) return run.phase;
    const advanced = Math.floor(ticks / (run.speed / 900));
    return Math.min(4, run.phase + advanced);
  };

  return (
    <div ref={ref} className="bold-card bold-blue relative overflow-hidden rounded-3xl p-5 sm:p-6">
      <span className="glass-shine" aria-hidden />
      <div className="relative flex items-center justify-between">
        <p className="bold-title text-sm font-medium">
          {RUNS.length} AI pentests running at once{" "}
          <span className="font-normal text-white/65">— example data</span>
        </p>
        <span className="inline-flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-wider text-white">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-white" />
          </span>
          Live
        </span>
      </div>

      <div className="bold-panel relative mt-5 overflow-hidden rounded-2xl">
      <div className="relative hidden grid-cols-[1.4fr_repeat(4,1fr)_0.8fr] gap-3 border-b border-slate-200/80 px-5 py-3 font-mono text-[0.6rem] uppercase tracking-wider text-slate-400 sm:grid">
        <span>Target</span>
        {PHASES.map((p) => (
          <span key={p}>{p}</span>
        ))}
        <span className="text-right">Phase</span>
      </div>

      <ul className="relative divide-y divide-slate-200/70">
        {RUNS.map((run) => {
          const phase = phaseOf(run);
          const litEngine = run.engine === active;
          return (
            <li
              key={run.target}
              className={cn(
                "grid grid-cols-[1fr_auto] items-center gap-3 px-5 py-3.5 transition-colors duration-500 sm:grid-cols-[1.4fr_repeat(4,1fr)_0.8fr]",
                litEngine ? "bg-primary/[0.05]" : "opacity-80",
              )}
            >
              <span className="truncate font-mono text-[0.8rem] text-slate-800">
                {run.target}
                {litEngine && (
                  <span className="ml-2 rounded-full bg-primary/10 px-1.5 py-0.5 font-sans text-[0.55rem] font-semibold uppercase tracking-wider text-primary">
                    Spotlight
                  </span>
                )}
              </span>

              <span className="flex items-center gap-1.5 sm:contents">
                {PHASES.map((_, seg) => {
                  const filled = phase > seg;
                  const partial = phase === seg;
                  return (
                    <span
                      key={seg}
                      className="bold-panel-bar-track relative h-2 w-8 overflow-hidden rounded-sm sm:w-full"
                      aria-hidden
                    >
                      <motion.span
                        className={cn(
                          "absolute inset-y-0 left-0 rounded-sm",
                          litEngine ? "bold-panel-bar" : "bg-slate-400",
                        )}
                        initial={false}
                        animate={{
                          width: filled ? "100%" : partial ? (reduced ? "100%" : "55%") : "0%",
                        }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </span>
                  );
                })}
              </span>

              <span
                className={cn(
                  "hidden text-right font-mono text-[0.65rem] uppercase tracking-wider sm:block",
                  phase >= 4
                    ? "font-semibold text-primary"
                    : "text-slate-400",
                )}
              >
                {PHASE_OF(phase)}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="relative border-t border-slate-200/80 px-5 py-3 font-mono text-[0.62rem] uppercase tracking-wider text-slate-400">
        Illustrated example — your scoped targets appear here during a run
      </p>
      </div>
    </div>
  );
}
