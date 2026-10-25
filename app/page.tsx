import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GpuStage } from "@/components/sections/gpu-stage";
import { ServicesBento } from "@/components/sections/services-bento";
import { WorkflowRoadmap } from "@/components/sections/workflow-roadmap";
import { CTA } from "@/components/cta";
import { Reveal, RevealHeading } from "@/components/reveal";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Button } from "@/components/ui/button";

const CLIENTS = ["FINSERV", "NORTHCARE", "ATLAS LOGISTICS", "VERDE RETAIL", "HELIO BANK", "ORBIT SAAS"];

const PRINCIPLES = [
  { t: "Start with the metric", d: "Every engagement opens with the number you want moved and a baseline we agree on." },
  { t: "Smallest system that works", d: "We ship the narrow version first, prove it against live traffic, then widen it." },
  { t: "Nothing is a black box", d: "Grounded answers, logged decisions, and a human in the loop wherever it matters." },
  { t: "We stay after launch", d: "Monitoring, evaluation and retraining — the part most projects quietly skip." },
];

export default function HomePage() {
  return (
    <>
      <GpuStage />

      <section className="border-y border-border py-8">
        <div className="mx-auto max-w-6xl overflow-hidden px-5 sm:px-8 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <div className="animate-marquee flex w-max gap-14 hover:[animation-play-state:paused]">
            {[...CLIENTS, ...CLIENTS].map((c, i) => (
              <span key={i} className="text-xs font-medium tracking-[0.2em] text-muted-foreground/60">
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      <ServicesBento />

      <WorkflowRoadmap
        eyebrow="How It Works"
        title="One Pipeline. Every Stage Accountable."
        description="Nearly every system we deploy follows this path. Scroll to send a request through it."
        stages={[
          {
            label: "Ingest",
            body: "Requests arrive from email, phone, chat, documents, and your CRM—normalized into one format the system can reason over.",
            tags: ["Email", "Voice", "Chat", "Documents", "CRM"],
          },
          {
            label: "Ground",
            body: "Relevant policy, history, and records are retrieved so every answer is anchored to your information, not the model's guesses.",
            tags: ["Retrieval", "Policies", "History"],
          },
          {
            label: "Decide",
            body: "The agent chooses the next action: answer, look something up, or call one of your systems through a controlled tool.",
            tags: ["Agent", "Tools", "Routing"],
          },
          {
            label: "Check",
            body: "Guardrails validate the decision against your rules. Low-confidence cases are routed to a person instead of guessed.",
            tags: ["Guardrails", "Evaluation", "Human review"],
          },
          {
            label: "Act",
            body: "The work is completed in your systems and logged end to end—so every outcome is measurable and auditable.",
            tags: ["APIs", "ERP", "Audit log"],
          },
        ]}
      />

      <section className="border-t border-border py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <Eyebrow>Our Approach</Eyebrow>
              <RevealHeading className="display mt-5 text-4xl sm:text-5xl">Four Commitments. No Exceptions.</RevealHeading>
              <p className="mt-4 text-muted-foreground">
                The standards behind every system we deploy—and the reason those systems are still running a year after launch.
              </p>
              <Button asChild variant="outline" className="mt-7">
                <Link href="/about">More about us</Link>
              </Button>
            </Reveal>

            <Reveal stagger={0.08} className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
              {PRINCIPLES.map((p, i) => (
                <div
                  key={p.t}
                  className="group bg-card p-7 transition-colors duration-300 hover:bg-muted"
                >
                  <span className="inline-block text-xs font-medium text-primary transition-transform duration-300 group-hover:-translate-y-0.5">
                    0{i + 1}
                  </span>
                  <h3 className="mt-3 text-base font-semibold">{p.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.d}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
