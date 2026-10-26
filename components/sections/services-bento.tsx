import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ServiceCard } from "@/components/service-card";
import { Reveal, RevealHeading } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SERVICES } from "@/lib/services";

/** The six services as equal cards, each with an animated 3D scene of what the service does. */
export function ServicesBento() {
  return (
    <section className="relative overflow-hidden border-t border-border py-8 [@media(min-height:780px)]:py-10 [@media(min-height:880px)]:py-12">
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-[var(--glow)] blur-[130px]" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-2xl">
            <Eyebrow>What We Do</Eyebrow>
            <RevealHeading className="display mt-3 text-3xl sm:text-4xl">
              Six Capabilities. One Accountable Team.
            </RevealHeading>
            <p className="mt-2 hidden max-w-xl text-xs text-muted-foreground [@media(min-height:780px)]:block">
              Every capability is a focused engagement with its own process, deliverables, and
              numbers—run by the same team from first conversation to ongoing support.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href="/services">
              All services <ArrowRight />
            </Link>
          </Button>
        </Reveal>

        <Reveal stagger={0.06} className="mt-4 grid gap-3 [@media(min-height:780px)]:mt-6 [@media(min-height:780px)]:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, i) => (
            <ServiceCard key={service.slug} service={service} index={i} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
