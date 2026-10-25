"use client";

import { motion } from "framer-motion";
import WorkflowDiagram from "./WorkflowDiagram";

const STEPS = [
  { n: "01", t: "Map the work", d: "We shadow the process, time it, and find where the hours actually go." },
  { n: "02", t: "Build the agent", d: "Retrieval, tools and guardrails wired to your live systems — not a sandbox." },
  { n: "03", t: "Prove it", d: "Shadow mode against real traffic until the numbers beat the baseline." },
  { n: "04", t: "Run it", d: "Monitoring, evals and retraining, with a human on call for the edge cases." },
];

export default function WorkflowSection() {
  return (
    <section id="workflow" className="relative overflow-hidden py-28">
      <div className="grid-bg absolute inset-0 opacity-30" />
      <div className="absolute left-1/2 top-1/3 h-[380px] w-[680px] -translate-x-1/2 rounded-full bg-violet/15 blur-[160px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-magenta">
            How it works
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            A live look at an <span className="text-gradient">agent pipeline</span>
          </h2>
          <p className="mt-4 text-white/60">
            This is the shape of nearly every system we ship: ingest, ground, decide, check, act —
            with a measurable outcome at the end of the wire.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="glass mt-12 rounded-3xl p-5 sm:p-8"
        >
          <WorkflowDiagram />
        </motion.div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <span className="text-sm font-semibold text-gradient">{s.n}</span>
              <h3 className="mt-3 text-lg font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
