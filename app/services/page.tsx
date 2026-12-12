import type { Metadata } from "next";
import { ServiceCard } from "@/components/service-card";
import { CTA } from "@/components/cta";
import { Reveal, RevealHeading } from "@/components/reveal";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SERVICES } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Free AI penetration testing, AI development, process automation, chatbots, voice agents, app development and AI consulting.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="rule-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <Eyebrow>What We Do</Eyebrow>
          <RevealHeading as="h1" className="display mt-5 max-w-2xl text-[2.1rem] sm:text-5xl lg:text-6xl">
            Seven Capabilities. One Accountable Team.
          </RevealHeading>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Pick the one closest to your problem. Each page sets out the process, what you get, and
            the questions clients ask before signing.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal stagger={0.07} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <ServiceCard key={s.slug} service={s} index={i} />
            ))}
          </Reveal>
        </div>
      </section>

      <CTA
        title="One Conversation. The Right Engagement."
        body="That's what the free consultation is for. Describe the problem and we'll point you at the right engagement — or tell you that you don't need one."
      />
    </>
  );
}
