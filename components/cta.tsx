import Link from "next/link";
import { ArrowRight, CalendarClock, Mail } from "lucide-react";
import { Magnetic } from "@/components/magnetic";
import { Reveal } from "@/components/reveal";

/** Titles are written as two sentences; the second one carries the accent. */
function splitTitle(title: string) {
  const at = title.indexOf(". ");
  if (at === -1) return [title, ""] as const;
  return [title.slice(0, at + 1), title.slice(at + 2)] as const;
}

export function CTA({
  eyebrow = "Next step",
  title = "Your Operations. Our Responsibility.",
  body = "Partner with a team that designs, deploys, and stays accountable for the AI running inside your business.",
}: {
  eyebrow?: string;
  title?: string;
  body?: string;
}) {
  const [lead, tail] = splitTitle(title);

  return (
    <section className="border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="cta-band relative isolate overflow-hidden rounded-3xl text-white">
          <div className="cta-aurora pointer-events-none absolute inset-0" />
          <div className="cta-mesh pointer-events-none absolute inset-0" />

          <Reveal className="relative grid gap-10 px-6 py-12 sm:px-10 sm:py-14 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14 lg:px-14">
            <div>
              <span className="eyebrow inline-flex items-center gap-2 text-white/70">
                <span className="size-1.5 rounded-full bg-white/80" />
                {eyebrow}
              </span>
              <h2 className="display mt-5 text-4xl sm:text-5xl lg:text-[3.4rem]">
                {lead}
                {tail ? <span className="block text-white/65">{tail}</span> : null}
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
                {body}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Magnetic>
                  <Link
                    href="/contact"
                    className="group/btn inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 font-sans text-sm font-semibold tracking-[-0.01em] text-[#0b1220] shadow-[0_16px_34px_-18px_rgba(0,0,0,0.9)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                  >
                    Book a call
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                  </Link>
                </Magnetic>
                <Magnetic strength={0.22}>
                  <Link
                    href="/work"
                    className="group/btn inline-flex h-12 items-center gap-2 rounded-full border border-white/35 px-7 font-sans text-sm font-medium text-white transition-colors duration-300 hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                  >
                    View case studies
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                  </Link>
                </Magnetic>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="cta-glass flex items-start gap-4 rounded-2xl border p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10">
                  <CalendarClock className="size-5" />
                </span>
                <div>
                  <p className="font-display text-lg leading-tight">A thirty-minute call</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/65 sm:text-sm">
                    No deck. We walk through the process you want to change and tell you honestly
                    whether AI belongs in it.
                  </p>
                </div>
              </div>

              <a
                href="mailto:hi@aistrategysolution.com"
                className="cta-glass flex items-start gap-4 rounded-2xl border p-5 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10">
                  <Mail className="size-5" />
                </span>
                <div>
                  <p className="break-all font-mono text-[0.8rem] leading-tight sm:text-sm">hi@aistrategysolution.com</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/65 sm:text-sm">
                    Write to us directly. A real reply lands within one business day.
                  </p>
                </div>
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
