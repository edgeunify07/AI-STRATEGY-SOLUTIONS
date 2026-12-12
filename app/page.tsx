import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PentestHero } from "@/components/sections/pentest-hero";
import { PentestFeatures } from "@/components/sections/pentest-features";
import { PentestPipeline } from "@/components/sections/pentest-pipeline";
import { PentestRequirements } from "@/components/sections/pentest-requirements";
import { PentestTrust, PentestAudiences, PentestArticles } from "@/components/sections/pentest-trust";
import { PentestStart } from "@/components/sections/pentest-start";
import { PentestFaq } from "@/components/sections/pentest-faq";
import { ServicesBento } from "@/components/sections/services-bento";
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
      {/* First screen: free AI pentesting */}
      <PentestHero />

      {/* Capability story: what the free test covers, how it runs, what it needs, how safe it is */}
      <PentestFeatures />
      <PentestPipeline />
      <PentestRequirements />
      <PentestTrust />
      <PentestAudiences />
      <PentestArticles />

      {/* Start free: scope form with authorisation gate */}
      <PentestStart />
      <PentestFaq />

      {/* Existing site, intact */}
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

            <Reveal stagger={0.08} className="grid gap-4 sm:grid-cols-2">
              {PRINCIPLES.map((p, i) => (
                <div
                  key={p.t}
                  className={`bold-card group relative overflow-hidden rounded-3xl p-7 transition-[box-shadow] duration-500 ${i % 3 === 0 ? "bold-blue" : i % 3 === 1 ? "bold-violet" : "bold-teal"}`}
                >
                  <span className="glass-shine" aria-hidden />
                  <span className="relative inline-block text-xs font-medium text-white/70 transition-transform duration-300 group-hover:-translate-y-0.5">
                    0{i + 1}
                  </span>
                  <h3 className="bold-title relative mt-3 text-base font-semibold">{p.t}</h3>
                  <p className="bold-sub relative mt-2 text-sm leading-relaxed">{p.d}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <CTA
        eyebrow="Free pentest, then we talk"
        title="Scope Your First Test. No Card Required."
        body="Send us a target you own. We'll run the free assessment, show you verified proof of what we found, and talk next steps like adults — no pricing page, no pressure."
      />
    </>
  );
}
