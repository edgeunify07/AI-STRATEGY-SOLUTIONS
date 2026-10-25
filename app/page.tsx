import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/sections/hero";
import { Workflow3D } from "@/components/sections/workflow";
import { ServiceCard } from "@/components/service-card";
import { CTA } from "@/components/cta";
import { Reveal, RevealHeading } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/lib/services";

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
      <Hero />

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

      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <Badge variant="accent">Services</Badge>
              <RevealHeading className="display mt-5 text-4xl sm:text-5xl">Six ways we put AI to work</RevealHeading>
              <p className="mt-4 text-muted-foreground">
                Each one is a focused engagement with its own process, deliverables and numbers.
                Open any of them to see how it actually runs.
              </p>
            </div>
            <Button asChild variant="ghost">
              <Link href="/services">
                All services <ArrowRight />
              </Link>
            </Button>
          </Reveal>

          <Reveal stagger={0.08} className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <ServiceCard key={s.slug} service={s} />
            ))}
          </Reveal>
        </div>
      </section>

      <Workflow3D
        title="A live look at an agent pipeline"
        description="This is the shape of nearly every system we ship: ingest, ground, decide, act — with a measurable outcome at the end of the wire."
        steps={[
          { label: "Ingest", detail: "Docs · calls · CRM" },
          { label: "Ground", detail: "Retrieval index" },
          { label: "Decide", detail: "Agent + tools" },
          { label: "Check", detail: "Policy & eval" },
          { label: "Act", detail: "API · email · ERP" },
        ]}
      />

      <section className="border-t border-border py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <Badge variant="accent">How we work</Badge>
              <RevealHeading className="display mt-5 text-4xl sm:text-5xl">Four rules we don’t break</RevealHeading>
              <p className="mt-4 text-muted-foreground">
                They&apos;re the reason our systems are still running a year after launch.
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
