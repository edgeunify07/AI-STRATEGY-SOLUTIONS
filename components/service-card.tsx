"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { Tilt } from "@/components/tilt";
import { ServiceIcon3D, type IconSignal } from "@/components/three/service-icons";
import { useIsDark } from "@/components/use-is-dark";
import type { Service } from "@/lib/services";

/** Service card: an animated 3D scene of the service over its copy; hover energises the scene. */
export function ServiceCard({ service, index }: { service: Service; index?: number }) {
  const { dark, mounted } = useIsDark();
  const signal = useRef<IconSignal>({ hover: false });

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onMouseEnter={() => (signal.current.hover = true)}
      onMouseLeave={() => (signal.current.hover = false)}
      onFocus={() => (signal.current.hover = true)}
      onBlur={() => (signal.current.hover = false)}
    >
      <Tilt className="h-full" max={5}>
        <div className="relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-[border-color,box-shadow] duration-500 group-hover:border-primary/50 group-hover:shadow-[0_30px_80px_-40px_var(--primary)]">
          {/* stage: a soft spotlight behind the scene that brightens on hover */}
          <div className="relative h-56 border-b border-border/60">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_65%_at_50%_45%,var(--glow),transparent_72%)] opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="pointer-events-none absolute inset-0 rule-grid opacity-40 [mask-image:radial-gradient(70%_70%_at_50%_50%,#000,transparent)]" />
            {mounted && (
              <ServiceIcon3D icon={service.icon} dark={dark} signal={signal} className="absolute inset-0" />
            )}
          </div>

          <div className="relative flex flex-1 flex-col p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                {index !== undefined && (
                  <p className="eyebrow text-[0.62rem] text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                )}
                <h3 className="mt-2 font-display text-2xl">{service.name}</h3>
              </div>
              <ArrowUpRight className="mt-1 size-5 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{service.short}</p>
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
              {service.capabilities.slice(0, 3).map((c) => (
                <li
                  key={c}
                  className="rounded-md border border-border px-2 py-1 font-mono text-[0.66rem] text-muted-foreground transition-colors duration-300 group-hover:border-primary/40 group-hover:text-foreground"
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Tilt>
    </Link>
  );
}
