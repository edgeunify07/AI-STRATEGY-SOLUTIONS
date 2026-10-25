"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

const NeuralScene = dynamic(() => import("./NeuralScene"), { ssr: false });

const STATS = [
  { value: "120+", label: "AI systems shipped" },
  { value: "38%", label: "Avg. cost per ticket saved" },
  { value: "6 wks", label: "Idea to production" },
  { value: "99.9%", label: "Agent uptime" },
];

export default function Hero() {
  return (
    <section id="top" className="relative min-h-screen overflow-hidden">
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div className="absolute left-1/2 top-[-18%] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-violet/25 blur-[140px]" />
      <div className="absolute right-[-10%] bottom-[-10%] h-[420px] w-[420px] rounded-full bg-cyan/20 blur-[150px]" />

      <div className="absolute inset-0 opacity-50 lg:left-[38%] lg:opacity-100">
        <NeuralScene />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-transparent lg:via-ink/60" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-5 pt-28 pb-16 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-white/80">
            <Sparkles size={14} className="text-cyan" />
            Agents · Voice · Automation
          </span>

          <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            AI that does the work,
            <br />
            <span className="text-gradient">not just the demo.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/65">
            We design, build and run intelligent chatbots, voice agents and process automation —
            wired into your real systems, measured against your real numbers.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#contact"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-7 py-3.5 text-sm font-semibold text-ink transition-transform hover:scale-105"
            >
              Get started today
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#services"
              className="glass rounded-full px-7 py-3.5 text-sm font-semibold text-white/85 transition-colors hover:text-white"
            >
              View our services
            </a>
          </div>
        </motion.div>

        <motion.dl
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/5 lg:grid-cols-4"
        >
          {STATS.map((s) => (
            <div key={s.label} className="bg-ink/70 px-6 py-6 backdrop-blur-md">
              <dt className="text-3xl font-semibold text-gradient">{s.value}</dt>
              <dd className="mt-1 text-xs uppercase tracking-wider text-white/50">{s.label}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
