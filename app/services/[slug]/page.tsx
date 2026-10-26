import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Workflow3D } from "@/components/sections/workflow";
import { ServiceIcon } from "@/components/service-icon";
import { CTA } from "@/components/cta";
import { Reveal, RevealHeading } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SERVICES, getService } from "@/lib/services";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return { title: service.name, description: service.short };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const index = SERVICES.findIndex((s) => s.slug === slug);
  const next = SERVICES[(index + 1) % SERVICES.length];

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="rule-grid pointer-events-none absolute inset-0" />
        <div
          className="pointer-events-none absolute left-1/4 top-[-30%] h-[420px] w-[420px] rounded-full blur-[130px]"
          style={{ background: "var(--glow)" }}
        />
        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> All services
          </Link>

          <div className="mt-8 flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground">
              <ServiceIcon name={service.icon} className="size-5" />
            </span>
            <Badge variant="outline">Service {String(index + 1).padStart(2, "0")}</Badge>
          </div>

          <RevealHeading as="h1" className="display mt-6 max-w-2xl text-[2.1rem] sm:text-5xl lg:text-6xl">{service.name}</RevealHeading>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {service.summary}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/contact">
                Discuss this project <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/work">See related work</Link>
            </Button>
          </div>

          <dl className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
            {service.outcomes.map((o) => (
              <div
                key={o.label}
                className="group bg-card px-6 py-6 transition-colors duration-300 hover:bg-muted"
              >
                <dt className="text-2xl font-semibold tracking-tight text-primary transition-transform duration-300 group-hover:-translate-y-0.5">
                  {o.metric}
                </dt>
                <dd className="mt-1 text-sm text-muted-foreground">{o.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Workflow3D
        eyebrow="The process"
        title={`One Process. Every Stage Visible.`}
        description="Every stage below is something you can see and sign off on. Drag the model to look around it."
        steps={service.workflow}
        shape={service.shape}
        className="border-t-0"
      />

      <section className="border-t border-border py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>What&apos;s included</Eyebrow>
            <h2 className="display mt-5 text-2xl sm:text-4xl">Capabilities</h2>
            <ul className="mt-8 space-y-3">
              {service.capabilities.map((c) => (
                <li
                  key={c}
                  className="group flex items-start gap-3 text-sm transition-transform duration-300 hover:translate-x-1"
                >
                  <Check className="mt-0.5 size-4 shrink-0 text-primary transition-transform duration-300 group-hover:scale-110" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <Eyebrow>Questions</Eyebrow>
            <h2 className="display mt-5 text-2xl sm:text-4xl">Before you ask</h2>
            <Accordion type="single" collapsible className="mt-6">
              {service.faq.map((f) => (
                <AccordionItem key={f.q} value={f.q}>
                  <AccordionTrigger>{f.q}</AccordionTrigger>
                  <AccordionContent>{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-border py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Link
            href={`/services/${next.slug}`}
            className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border p-6 transition-colors hover:border-primary/40"
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Next service</p>
              <p className="mt-1 text-xl font-semibold">{next.name}</p>
            </div>
            <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
        </div>
      </section>

      <CTA title={`${service.name}. Built Around Your Operations.`} />
    </>
  );
}
