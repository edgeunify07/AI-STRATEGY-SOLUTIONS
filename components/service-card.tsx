"use client";

import Link from "next/link";
import { Check, ChevronRight, Sparkles } from "lucide-react";
import { ServiceIcon } from "@/components/service-icon";
import { ServiceVisual } from "@/components/service-visual";
import type { Service } from "@/lib/services";

/**
 * Service card: an animated xtract-style visual of the service over a
 * buyer's-eye summary of it — what the engagement is, the three capabilities
 * it leads with, and the number the service is held to. The visual plays
 * continuously while visible (pausing off-screen), and the service's tint
 * drives the wash, border, icon tile, rules and link through one custom
 * property.
 */
export function ServiceCard({ service, index }: { service: Service; index?: number }) {
  const headline = service.outcomes[0];
  const featured = service.featured ?? false;

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      style={{ "--tint": service.tint } as React.CSSProperties}
    >
      <div className="glass-card relative flex h-full flex-col overflow-hidden rounded-2xl border transition-[border-color,box-shadow,transform] duration-500 group-hover:-translate-y-0.5">
        {/* xtract-style drifting spotlight + hover shine sweep */}
        <span className="glass-spot inset-x-0 top-0 h-44" aria-hidden />
        <span className="glass-shine" aria-hidden />
        {/* the service's colour, strongest at the top-left corner */}
        <div className="tint-wash pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-100" />

        {featured && (
          <>
            <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-indigo-400 via-sky-300 to-indigo-400" aria-hidden />
            <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-indigo-400 px-2.5 py-1 font-mono text-[0.55rem] font-semibold uppercase tracking-wider text-[#0b1030] shadow-[0_8px_20px_-8px_rgba(129,140,248,0.9)]">
              <Sparkles className="size-3" /> Start free
            </span>
          </>
        )}

        {/* animated xtract-style visual for this service — plays in view,
            pauses off-screen, flips palette with the theme */}
        <div className="relative flex h-[11.5rem] shrink-0 items-center justify-center overflow-hidden px-4 pt-2">
          <ServiceVisual icon={service.icon} />
        </div>

        <div className="relative flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-center gap-2.5">
            <span className="tint-tile grid size-9 shrink-0 place-items-center rounded-lg border">
              <ServiceIcon name={service.icon} className="size-[1.1rem]" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[0.56rem] uppercase tracking-[0.16em] text-primary dark:text-white/60">
                {service.badge}
              </p>
              <h3 className="glass-title font-display text-[1.07rem] leading-tight">{service.name}</h3>
            </div>
            {index !== undefined && (
              <span className="eyebrow ml-auto text-[0.56rem] text-slate-400 dark:text-white/40">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
          </div>

          <p className="glass-body mt-3 line-clamp-3 text-[0.78rem] leading-relaxed">
            {service.pitch}
          </p>

          <ul className="mt-3 space-y-1.5">
            {service.capabilities.slice(0, 3).map((capability) => (
              <li key={capability} className="flex items-start gap-2 text-[0.73rem] leading-snug">
                <Check className="mt-[0.15rem] size-3 shrink-0 text-primary dark:text-white/70" />
                <span className="text-slate-700 dark:text-white/85">{capability}</span>
              </li>
            ))}
          </ul>

          {/* the number the engagement is held to, then the way in */}
          <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-200/80 pt-3 dark:border-white/10">
            <div className="min-w-0">
              <p className="glass-title font-mono text-[0.78rem] leading-none">{headline.metric}</p>
              <p className="glass-dim mt-1 truncate text-[0.66rem]">{headline.label}</p>
            </div>
            <span className="glass-link inline-flex shrink-0 items-center gap-1 font-mono text-[0.62rem] uppercase tracking-[0.16em]">
              {featured ? "Scope free" : "Learn more"}
              <ChevronRight className="size-3 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
