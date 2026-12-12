"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal, RevealHeading } from "@/components/reveal";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Tilt } from "@/components/tilt";
import { ARTICLES } from "@/lib/articles";

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ArticlesListing() {
  const [featured, ...rest] = ARTICLES;
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      {/* featured article */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link
          href={`/articles/${featured.slug}`}
          className="bold-card bold-blue group relative block overflow-hidden rounded-3xl p-8 transition-[box-shadow] duration-500 sm:p-12"
        >
          <span className="glass-shine" aria-hidden />
          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 font-mono text-[0.58rem] font-semibold uppercase tracking-wider text-[#04122e]">
              Featured · {featured.tag}
            </span>
            <h2 className="bold-title mt-6 text-3xl leading-tight sm:text-4xl">{featured.title}</h2>
            <p className="bold-sub mt-4 leading-relaxed">{featured.excerpt}</p>
            <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.65rem] uppercase tracking-wider text-white/70">
              <span>{formatDate(featured.date)}</span>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" /> {featured.readTime} min read
              </span>
              <span aria-hidden>·</span>
              <span>{featured.author}</span>
            </p>
            <span className="bold-link mt-8 inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.16em]">
              Read the field note
              <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </motion.div>

      {/* grid */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((a, i) => (
          <motion.article
            key={a.slug}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.65, delay: (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="group"
          >
            <Tilt className="h-full" max={4}>
              <Link
                href={`/articles/${a.slug}`}
                className={`bold-card group relative flex h-full flex-col overflow-hidden rounded-3xl p-7 transition-[box-shadow,transform] duration-500 group-hover:-translate-y-1 ${i % 3 === 0 ? "bold-blue" : i % 3 === 1 ? "bold-violet" : "bold-teal"}`}
              >
                <span className="glass-shine" aria-hidden />
                <div className="relative flex items-center justify-between gap-3">
                  <p className="eyebrow text-[0.62rem] text-white/70">{a.tag}</p>
                  <ArrowUpRight className="size-4 text-white/60 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </div>
                <h3 className="bold-title relative mt-3 text-[1.35rem] leading-snug">{a.title}</h3>
                <p className="bold-sub relative mt-3 flex-1 text-sm leading-relaxed">{a.excerpt}</p>
                <p className="relative mt-6 flex items-center gap-3 font-mono text-[0.62rem] uppercase tracking-wider text-white/65">
                  <span>{formatDate(a.date)}</span>
                  <span aria-hidden>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3" /> {a.readTime} min
                  </span>
                </p>
              </Link>
            </Tilt>
          </motion.article>
        ))}
      </div>
    </div>
  );
}

export function ArticlesHeader() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="rule-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/3 top-[-30%] h-[360px] w-[560px] rounded-full bg-[var(--glow)] blur-[130px]" />
      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <Eyebrow>Research &amp; Field Notes</Eyebrow>
        <RevealHeading as="h1" className="display mt-5 max-w-3xl text-[2.1rem] sm:text-5xl lg:text-6xl">
          How Autonomous Pentesting Actually Works.
        </RevealHeading>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Short, practical articles from the people running the tests — attack chains, OT safety,
          offline deployment and the evidence auditors ask for.
        </p>
      </div>
    </section>
  );
}
