import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/magnetic";
import { Reveal } from "@/components/reveal";

export function CTA({
  title = "Your Operations. Our Responsibility.",
  body = "Partner with a team that designs, deploys, and stays accountable for the AI running inside your business.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-14 text-center sm:px-12">
          <div
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-[640px] -translate-x-1/2 blur-[110px]"
            style={{ background: "var(--glow)" }}
          />
          <Reveal className="relative">
            <h2 className="display mx-auto max-w-xl text-4xl sm:text-5xl">{title}</h2>
            <p className="mx-auto mt-5 max-w-lg text-muted-foreground">{body}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Magnetic>
                <Button asChild size="lg">
                  <Link href="/contact">
                    Talk to an expert <ArrowRight />
                  </Link>
                </Button>
              </Magnetic>
              <Magnetic strength={0.22}>
                <Button asChild size="lg" variant="outline">
                  <Link href="/work">
                    View case studies <ArrowRight />
                  </Link>
                </Button>
              </Magnetic>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
