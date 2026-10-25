"use client";

import { motion } from "framer-motion";
import {
  Bot,
  BrainCircuit,
  Workflow,
  AudioLines,
  Smartphone,
  Compass,
} from "lucide-react";

const SERVICES = [
  {
    icon: BrainCircuit,
    title: "AI Development",
    body: "Custom models built for one job and measured on it.",
    points: ["Machine learning models", "Neural architecture design", "Custom algorithms", "Training & optimization"],
    accent: "from-cyan/30 to-transparent",
  },
  {
    icon: Workflow,
    title: "Process Automation",
    body: "Take the repetitive path out of the human's day.",
    points: ["Workflow optimization", "Document processing", "Data entry automation", "Systems integration"],
    accent: "from-violet/30 to-transparent",
  },
  {
    icon: Bot,
    title: "Chatbot Development",
    body: "Assistants that hold context and resolve, not deflect.",
    points: ["Natural language understanding", "Multi-platform integration", "Context-aware responses", "Conversation analytics"],
    accent: "from-magenta/30 to-transparent",
  },
  {
    icon: AudioLines,
    title: "Voice Agents",
    body: "Real-time phone and in-app voice with human latency.",
    points: ["Speech recognition", "Natural voice synthesis", "Multi-language support", "Real-time processing"],
    accent: "from-cyan/30 to-transparent",
  },
  {
    icon: Smartphone,
    title: "App Development",
    body: "Products with intelligence built into the core flow.",
    points: ["Cross-platform delivery", "AI-powered features", "Real-time analytics", "Cloud integration"],
    accent: "from-lime/25 to-transparent",
  },
  {
    icon: Compass,
    title: "AI Consulting",
    body: "Where AI pays off for you — and where it doesn't.",
    points: ["AI strategy development", "Technology assessment", "Implementation planning", "ROI analysis"],
    accent: "from-violet/30 to-transparent",
  },
];

export default function Services() {
  return (
    <section id="services" className="relative py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan">Services</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            Six ways we put <span className="text-gradient">AI to work</span>
          </h2>
          <p className="mt-4 text-white/60">
            Every engagement starts with the metric you want moved, then works backwards into the
            smallest system that moves it.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <motion.article
              key={s.title}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              className="group glass relative overflow-hidden rounded-3xl p-7 transition-transform duration-300 hover:-translate-y-1.5"
            >
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${s.accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
              />
              <div className="relative">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-cyan ring-1 ring-white/15">
                  <s.icon size={22} />
                </span>
                <h3 className="mt-5 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{s.body}</p>
                <ul className="mt-5 space-y-2">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-sm text-white/70">
                      <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-cyan to-magenta" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
