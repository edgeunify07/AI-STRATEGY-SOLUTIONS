"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { ServiceIcon3D, type IconSignal } from "@/components/three/service-icons";
import { useIsDark } from "@/components/use-is-dark";
import type { Service } from "@/lib/services";

/**
 * Service card: a 3D scene of the service over its copy. The scene holds a still
 * pose and only plays while the card is hovered or keyboard-focused.
 */
export function ServiceCard({ service, index }: { service: Service; index?: number }) {
  const { dark, mounted } = useIsDark();
  const signal = useRef<IconSignal>({ hover: false });
  const play = (on: boolean) => () => {
    signal.current.hover = on;
  };

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onMouseEnter={play(true)}
      onMouseLeave={play(false)}
      onFocus={play(true)}
      onBlur={play(false)}
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-[border-color,box-shadow] duration-500 group-hover:border-primary/50 group-hover:shadow-[0_24px_60px_-40px_var(--primary)]">
        <div className="relative h-24 border-b border-border/60 [@media(min-height:820px)]:h-28 [@media(min-height:880px)]:h-36">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_65%_at_50%_45%,var(--glow),transparent_72%)] opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
          <div className="rule-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(70%_70%_at_50%_50%,#000,transparent)]" />
          {mounted && (
            <ServiceIcon3D
              icon={service.icon}
              dark={dark}
              signal={signal}
              distance={5.6}
              className="absolute inset-0"
            />
          )}
        </div>

        <div className="relative flex flex-1 flex-col p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              {index !== undefined && (
                <p className="eyebrow text-[0.58rem] text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </p>
              )}
              <h3 className="mt-1 font-display text-lg leading-tight">{service.name}</h3>
            </div>
            <ArrowUpRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{service.short}</p>
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-3 [@media(max-height:739px)]:hidden">
            {service.capabilities.slice(0, 2).map((c) => (
              <li
                key={c}
                className="rounded-md border border-border px-2 py-0.5 font-mono text-[0.6rem] text-muted-foreground transition-colors duration-300 group-hover:border-primary/40 group-hover:text-foreground"
              >
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Link>
  );
}
