"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const ShapesScene = dynamic(() => import("./ShapesScene"), { ssr: false });
import { ShieldCheck, Users, Repeat, LineChart } from "lucide-react";

const PILLARS = [
  { icon: ShieldCheck, t: "Ethical by default", d: "Clear data boundaries, auditable decisions, humans in the loop where it counts." },
  { icon: Users, t: "Human-centered", d: "Engineers, data scientists and strategists who design for the person using it." },
  { icon: Repeat, t: "End to end", d: "Strategy, build, deployment and the long tail of support afterwards." },
  { icon: LineChart, t: "Measured", d: "Every engagement carries a baseline and a number we're accountable to." },
];

const EXPERTISE = [
  "Machine learning", "Deep learning", "NLP", "Computer vision", "Conversational AI",
  "Process automation", "Cloud computing", "Data analytics", "API development", "Mobile development",
];

export default function About() {
  return (
    <section id="about" className="relative overflow-hidden py-28">
      <div className="pointer-events-none absolute left-[-24%] top-1/2 hidden h-[620px] w-[620px] -translate-y-1/2 opacity-25 lg:block">
        <ShapesScene />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/85 to-ink" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime">About us</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Bridging complex AI and <span className="text-gradient">practical business</span>
            </h2>
            <p className="mt-5 leading-relaxed text-white/65">
              We&apos;re a forward-thinking AI agency built around intelligent automation. Our mission
              is to make AI accessible to businesses of every size — not just the ones with a
              research lab. Our team of AI engineers, data scientists and business strategists
              brings decades of combined experience to that job.
            </p>
            <p className="mt-4 leading-relaxed text-white/65">
              The approach is deliberately human-centered: solutions that are technically advanced,
              intuitive to use, ethical in how they handle data, and aligned to the goal you hired
              us for.
            </p>

            <div className="mt-8 flex flex-wrap gap-2.5">
              {EXPERTISE.map((e) => (
                <span
                  key={e}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs text-white/70"
                >
                  {e}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {PILLARS.map((p, i) => (
              <motion.div
                key={p.t}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="glass rounded-3xl p-6"
              >
                <p.icon size={22} className="text-violet" />
                <h3 className="mt-4 text-base font-semibold">{p.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{p.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
