import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ServiceCard } from "@/components/service-card";
import { Reveal, RevealHeading } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SERVICES } from "@/lib/services";

/** Luntra-style bento: one featured capability, five around it, each with its own 3D icon. */
export function ServicesBento() {
  const [featured, ...rest] = SERVICES;

  return (
    <section className="relative overflow-hidden border-t border-border py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-[var(--glow)] blur-[140px]" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow className="justify-center">What We Do</Eyebrow>
          <RevealHeading className="display mt-5 text-4xl sm:text-5xl">
            Six Capabilities. One Accountable Team.
          </RevealHeading>
          <p className="mt-5 text-muted-foreground">
            Every capability is a focused engagement with its own process, deliverables, and numbers—run
            by the same team from first conversation to ongoing support.
          </p>
        </Reveal>

        <Reveal stagger={0.08} className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-1 lg:row-span-2">
            <ServiceCard service={featured} index={0} featured />
          </div>
          {rest.map((service, i) => (
            <ServiceCard key={service.slug} service={service} index={i + 1} />
          ))}
        </Reveal>

        <div className="mt-12 text-center">
          <Button asChild variant="outline" size="lg">
            <Link href="/services">
              All services <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
