import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CTA } from "@/components/cta";
import { Reveal, RevealHeading } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected AI systems we've designed, built and kept running in production.",
};

const CASES = [
  {
    tag: "Voice agent",
    service: "voice-agents",
    title: "Inbound scheduling for a clinic network",
    result: "71% of calls handled without a human",
    body: "A real-time voice agent that books, reschedules and confirms appointments against the live practice calendar, transferring anything clinical to staff with the transcript attached.",
  },
  {
    tag: "Document AI",
    service: "process-automation",
    title: "Claims intake, parsed and routed",
    result: "9 minutes → 40 seconds per claim",
    body: "Extraction, validation and exception routing across a dozen insurer formats, with every decision logged for audit.",
  },
  {
    tag: "Support agent",
    service: "chatbot-development",
    title: "Tier-1 resolution for a B2B SaaS",
    result: "CSAT up 0.6 points",
    body: "A retrieval-grounded assistant with tool access to billing, provisioning and status — so conversations end in a change, not a link.",
  },
  {
    tag: "Forecasting",
    service: "ai-development",
    title: "Demand forecasting for a retail group",
    result: "22% less overstock",
    body: "A custom model trained on four years of store-level sales, weather and promotion data, deployed behind the existing planning tool.",
  },
];

export default function WorkPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="rule-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <Eyebrow>Case Studies</Eyebrow>
          <RevealHeading as="h1" className="display mt-5 max-w-2xl text-[2.1rem] sm:text-5xl lg:text-6xl">AI Work Measured by Business Outcomes.</RevealHeading>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            A sample of what we&apos;ve shipped and what it changed. Figures below are illustrative
            placeholders pending client sign-off.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal stagger={0.08} className="grid gap-5 sm:grid-cols-2">
            {CASES.map((c) => (
              <Card key={c.title} className="group flex h-full flex-col p-7 transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_24px_60px_-40px_var(--primary)]">
                <Badge variant="outline">{c.tag}</Badge>
                <h2 className="mt-5 text-xl font-semibold tracking-tight">{c.title}</h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
                <p className="mt-6 text-2xl font-semibold text-primary transition-transform duration-500 group-hover:-translate-y-0.5">{c.result}</p>
                <Link
                  href={`/services/${c.service}`}
                  className="group mt-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Related service
                  <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </Card>
            ))}
          </Reveal>
        </div>
      </section>

      <CTA title="Your Process. Our Next Outcome." />
    </>
  );
}
