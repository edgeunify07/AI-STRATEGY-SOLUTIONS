"use client";

import { motion } from "framer-motion";

type Node = {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  accent: string;
};

const NODES: Node[] = [
  { id: "in", label: "Ingest", sub: "Docs · Calls · CRM", x: 60, y: 180, accent: "#37e6ff" },
  { id: "clean", label: "Normalize", sub: "Parse & embed", x: 260, y: 90, accent: "#37e6ff" },
  { id: "rag", label: "Vector Store", sub: "Retrieval index", x: 260, y: 285, accent: "#8b5cf6" },
  { id: "agent", label: "Agent Core", sub: "LLM + tools", x: 490, y: 180, accent: "#8b5cf6" },
  { id: "guard", label: "Guardrails", sub: "Policy & eval", x: 700, y: 80, accent: "#a3e635" },
  { id: "act", label: "Actions", sub: "API · Email · ERP", x: 700, y: 285, accent: "#ff4ecd" },
  { id: "out", label: "Outcome", sub: "Resolved ticket", x: 905, y: 180, accent: "#ff4ecd" },
];

const EDGES: [string, string][] = [
  ["in", "clean"],
  ["in", "rag"],
  ["clean", "agent"],
  ["rag", "agent"],
  ["agent", "guard"],
  ["agent", "act"],
  ["guard", "out"],
  ["act", "out"],
];

const byId = (id: string) => NODES.find((n) => n.id === id)!;

function path(a: Node, b: Node) {
  const ax = a.x + 150;
  const ay = a.y + 34;
  const bx = b.x;
  const by = b.y + 34;
  const mid = (ax + bx) / 2;
  return `M ${ax} ${ay} C ${mid} ${ay}, ${mid} ${by}, ${bx} ${by}`;
}

export default function WorkflowDiagram() {
  return (
    <div className="relative w-full overflow-x-auto">
      <svg
        viewBox="0 0 1070 400"
        className="w-full min-w-[840px]"
        role="img"
        aria-label="An AI agent workflow: data is ingested, normalized and embedded, retrieved by an agent core, checked by guardrails, and executed as actions that produce an outcome."
      >
        <defs>
          <linearGradient id="wire" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#37e6ff" />
            <stop offset="55%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ff4ecd" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {EDGES.map(([from, to], i) => {
          const d = path(byId(from), byId(to));
          return (
            <g key={`${from}-${to}`}>
              <path d={d} stroke="url(#wire)" strokeWidth={1.6} fill="none" opacity={0.45} />
              <path
                d={d}
                stroke="url(#wire)"
                strokeWidth={2.4}
                fill="none"
                strokeDasharray="10 320"
                filter="url(#glow)"
                style={{
                  animation: `dash-flow ${3.2 + (i % 3) * 0.6}s linear infinite`,
                  animationDelay: `${i * 0.35}s`,
                }}
              />
            </g>
          );
        })}

        {NODES.map((n, i) => (
          <motion.g
            key={n.id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ delay: i * 0.08, duration: 0.5, ease: "easeOut" }}
          >
            <rect
              x={n.x}
              y={n.y}
              width={150}
              height={68}
              rx={16}
              fill="rgba(17,20,42,0.92)"
              stroke={n.accent}
              strokeWidth={1.2}
            />
            <rect
              x={n.x}
              y={n.y}
              width={150}
              height={68}
              rx={16}
              fill="none"
              stroke={n.accent}
              strokeWidth={4}
              opacity={0.12}
            />
            <circle cx={n.x + 20} cy={n.y + 24} r={4} fill={n.accent} filter="url(#glow)" />
            <text x={n.x + 34} y={n.y + 28} fill="#e8ecff" fontSize={15} fontWeight={600}>
              {n.label}
            </text>
            <text x={n.x + 20} y={n.y + 50} fill="#96a0c8" fontSize={11.5}>
              {n.sub}
            </text>
          </motion.g>
        ))}
      </svg>
    </div>
  );
}
