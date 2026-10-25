"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Magnetic } from "@/components/magnetic";
import { useIsDark } from "@/components/use-is-dark";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

export function Hero() {
  const { dark, mounted } = useIsDark();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from("[data-hero-item]", {
        opacity: 0,
        y: 28,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.09,
        delay: 0.1,
      });
      gsap.from("[data-hero-canvas]", {
        opacity: 0,
        scale: 0.94,
        duration: 1.2,
        ease: "power2.out",
        delay: 0.25,
      });

      // the panel drifts up and softens as the page scrolls away
      gsap.to("[data-hero-canvas]", {
        yPercent: -12,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.5 },
      });

      gsap.to("[data-hero-copy]", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.5 },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden">
      <div className="rule-grid pointer-events-none absolute inset-0" />
      <div
        className="pointer-events-none absolute right-[-10%] top-[-20%] h-[520px] w-[520px] rounded-full blur-[130px]"
        style={{ background: "var(--glow)" }}
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-2 lg:gap-6 lg:pb-28 lg:pt-24">
        <div data-hero-copy>
          <Badge variant="outline" data-hero-item>
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Agents · Voice · Automation
          </Badge>

          <h1
            data-hero-item
            className="display mt-6 text-5xl leading-[1.04] sm:text-6xl lg:text-[4.25rem]"
          >
            AI that does the work,
            <br />
            <span className="text-primary">not just the demo.</span>
          </h1>

          <p data-hero-item className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            We design, build and run intelligent chatbots, voice agents and process automation —
            wired into your real systems and measured against your real numbers.
          </p>

          <div data-hero-item className="mt-8 flex flex-wrap gap-3">
            <Magnetic>
              <Button asChild size="lg">
                <Link href="/contact">
                  Start a project <ArrowRight />
                </Link>
              </Button>
            </Magnetic>
            <Magnetic strength={0.22}>
              <Button asChild size="lg" variant="outline">
                <Link href="/services">Explore services</Link>
              </Button>
            </Magnetic>
          </div>

          <p data-hero-item className="mt-8 text-sm text-muted-foreground">
            Free first consultation · Transparent pricing · Support after launch
          </p>
        </div>

        <div data-hero-canvas className="relative h-[360px] sm:h-[460px] lg:h-[560px]">
          {mounted && <HeroScene dark={dark} />}
        </div>
      </div>
    </section>
  );
}
