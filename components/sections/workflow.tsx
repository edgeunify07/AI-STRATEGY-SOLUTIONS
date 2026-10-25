"use client";

import dynamic from "next/dynamic";
import { Badge } from "@/components/ui/badge";
import { Reveal, RevealHeading } from "@/components/reveal";
import { useIsDark } from "@/components/use-is-dark";
import type { WorkflowStep } from "@/components/three/WorkflowScene";

const WorkflowScene = dynamic(() => import("@/components/three/WorkflowScene"), { ssr: false });

export function Workflow3D({
  steps,
  shape = 0,
  eyebrow = "How it works",
  title,
  description,
  className = "",
}: {
  steps: WorkflowStep[];
  shape?: 0 | 1 | 2;
  eyebrow?: string;
  title: string;
  description: string;
  className?: string;
}) {
  const { dark, mounted } = useIsDark();

  return (
    <section className={`border-t border-border py-20 sm:py-28 ${className}`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="max-w-xl">
          <Badge variant="accent">{eyebrow}</Badge>
          <RevealHeading className="display mt-5 text-4xl sm:text-5xl">{title}</RevealHeading>
          <p className="mt-4 text-muted-foreground">{description}</p>
        </Reveal>

        <Reveal
          delay={0.05}
          y={40}
          className="mt-10 h-[360px] overflow-hidden rounded-2xl border border-border bg-card transition-colors duration-500 hover:border-primary/30 sm:h-[440px]"
        >
          {mounted && <WorkflowScene steps={steps} dark={dark} shape={shape} />}
        </Reveal>
        <p className="mt-3 text-center text-xs text-muted-foreground">Drag to rotate · click a card to focus it</p>
      </div>
    </section>
  );
}
