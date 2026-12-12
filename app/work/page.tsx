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
    tag: "AI pentesting · web & API",
    service: "security-testing",
    featured: true,
    title: "A broken-access flaw in production, found free",
    result: "Critical path proven in minutes",
    body: "An unauthenticated order-record flaw — the kind scanners flag as 'possible' — was exploited end to end, chained, and independently re-verified before it reached the report. First assessment: free.",
  },
  {
    tag: "AI pentesting · network & AD",
    service: "security-testing",
    featured: true,
    title: "From perimeter foothold to domain admin",
    result: "Full attack path, demonstrated",
    body: "External perimeter testing chained into internal network and Active Directory paths, landing on domain-admin-equivalent access — with replay steps for every hop so the fix could be targeted, not guessed.",
  },
  {
    tag: "AI pentesting · air-gapped",
    service: "security-testing",
    featured: true,
    title: "Offline assessment, zero data leaving site",
    result: "Same coverage, no connection",
    body: "Web, API and network testing run entirely on the client's own servers with a local model — critical infrastructure assessed with nothing phoning home.",
  },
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
            {CASES.map((c, i) => (
              <Card key={c.title} className={`bold-card group relative flex h-full flex-col overflow-hidden rounded-3xl border p-7 transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 ${"featured" in c && c.featured ? "bold-blue" : i % 3 === 1 ? "bold-violet" : i % 3 === 2 ? "bold-teal" : "bold-blue"}`}>
                <span className="glass-shine" aria-hidden />
                <div className="relative flex items-center justify-between gap-3">
                  <Badge variant="outline" className="border-white/35 bg-white/15 text-white backdrop-blur-sm">{c.tag}</Badge>
                  {"featured" in c && c.featured && (
                    <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[0.55rem] font-semibold uppercase tracking-wider text-[#04122e]">
                      Free first test
                    </span>
                  )}
                </div>
                <h2 className="bold-title relative mt-5 text-xl font-semibold tracking-tight">{c.title}</h2>
                <p className="bold-sub relative mt-3 flex-1 text-sm leading-relaxed">{c.body}</p>
                <div className="bold-panel relative mt-6 rounded-2xl p-4">
                  <p className="bold-panel-title text-2xl font-semibold tracking-tight">{c.result}</p>
                </div>
                <Link
                  href={`/services/${c.service}`}
                  className="bold-link group relative mt-5 inline-flex items-center gap-1.5 text-sm transition-colors"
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
