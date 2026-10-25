"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const CASES = [
  {
    tag: "Voice agent",
    title: "Inbound scheduling for a 40-clinic network",
    result: "71% of calls handled without a human",
    body: "A real-time voice agent that books, reschedules and confirms against the live EMR calendar.",
    accent: "from-cyan/25 via-violet/10",
  },
  {
    tag: "Document AI",
    title: "Claims intake, parsed and routed",
    result: "9 min → 40 sec per claim",
    body: "Extraction, validation and exception routing across a dozen insurer formats.",
    accent: "from-violet/25 via-magenta/10",
  },
  {
    tag: "Support agent",
    title: "Tier-1 resolution for a B2B SaaS",
    result: "CSAT up 0.6 points",
    body: "Retrieval-grounded assistant with tool access to billing, provisioning and status.",
    accent: "from-magenta/25 via-cyan/10",
  },
];

const LOGOS = ["FINSERV", "NORTHCARE", "ATLAS LOGISTICS", "VERDE RETAIL", "HELIO BANK", "ORBIT SAAS"];

export default function Work() {
  return (
    <section id="work" className="relative py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet">Work</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Systems in <span className="text-gradient">production</span>
            </h2>
          </div>
          <a href="#contact" className="group inline-flex items-center gap-2 text-sm text-white/70 hover:text-white">
            Talk about yours
            <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {CASES.map((c, i) => (
            <motion.article
              key={c.title}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative overflow-hidden rounded-3xl border border-white/10 p-7"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${c.accent} to-transparent opacity-70`} />
              <div className="relative">
                <span className="rounded-full bg-black/40 px-3 py-1 text-[11px] uppercase tracking-wider text-white/70">
                  {c.tag}
                </span>
                <h3 className="mt-5 text-xl font-semibold leading-snug">{c.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/65">{c.body}</p>
                <p className="mt-6 text-2xl font-semibold text-gradient">{c.result}</p>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="relative mt-16 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <div className="animate-marquee flex w-max gap-14">
            {[...LOGOS, ...LOGOS].map((l, i) => (
              <span key={i} className="text-sm font-semibold tracking-[0.2em] text-white/25">
                {l}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
