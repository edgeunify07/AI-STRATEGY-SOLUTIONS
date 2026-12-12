import type { Metadata } from "next";
import { CTA } from "@/components/cta";
import { Reveal, RevealHeading } from "@/components/reveal";
import { Eyebrow } from "@/components/ui/eyebrow";

export const metadata: Metadata = {
  title: "About",
  description:
    "A forward-thinking AI agency built around intelligent automation — engineers, data scientists and strategists making AI practical for businesses of every size.",
};

const PILLARS = [
  { t: "Ethical by default", d: "Clear data boundaries, auditable decisions, and a human in the loop wherever the cost of being wrong is real." },
  { t: "Human-centered", d: "Engineers, data scientists and strategists who design for the person who has to use the thing every day." },
  { t: "End to end", d: "Strategy, build, deployment and the long tail of support afterwards — one team, one accountability." },
  { t: "Measured", d: "Every engagement carries a baseline and a number we hold ourselves to. No vanity metrics." },
];

const EXPERTISE = [
  "Machine learning", "Deep learning", "NLP", "Computer vision", "Conversational AI",
  "Process automation", "Cloud computing", "Data analytics", "API development", "Mobile development",
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="rule-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <Eyebrow>About AI Strategy Solution</Eyebrow>
          <RevealHeading as="h1" className="display mt-5 max-w-3xl text-[2.1rem] sm:text-5xl lg:text-6xl">
            Complex Technology. Practical Outcomes.
          </RevealHeading>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            We&apos;re a forward-thinking AI agency built around intelligent automation. Our mission
            is to make AI accessible to businesses of every size — not just the ones with a research
            lab down the hall.
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <h2 className="display text-2xl sm:text-4xl">A Human-Centered Approach.</h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">
              Deliberately human-centered: solutions that are technically advanced, intuitive to
              use, ethical in how they handle data, and aligned to the goal you hired us for. Our
              team of AI engineers, data scientists and business strategists brings decades of
              combined experience to that job.
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              We keep exploring new research because the field moves — but we only put something in
              front of your customers once it has earned its place against the boring alternative.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {EXPERTISE.map((e) => (
                <span
                  key={e}
                  className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-[color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:text-foreground"
                >
                  {e}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal stagger={0.08} className="grid gap-4 sm:grid-cols-2">
            {PILLARS.map((p, i) => (
              <div key={p.t} className={`bold-card group relative overflow-hidden rounded-3xl p-7 transition-[box-shadow] duration-500 ${i % 3 === 0 ? "bold-blue" : i % 3 === 1 ? "bold-violet" : "bold-teal"}`}>
                <span className="glass-shine" aria-hidden />
                <h3 className="bold-title relative text-base font-semibold">{p.t}</h3>
                <p className="bold-sub relative mt-2 text-sm leading-relaxed">{p.d}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <CTA title="A Short Call. A Clear Answer." body="Thirty minutes, no deck. Tell us what's slowing your operations and we'll tell you honestly whether AI is the right tool." />
    </>
  );
}
