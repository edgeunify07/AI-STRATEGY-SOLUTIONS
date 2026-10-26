"use client";

import Link from "next/link";
import { useRef } from "react";
import { Check, ChevronRight } from "lucide-react";
import { ServiceIcon } from "@/components/service-icon";
import { ServiceIcon3D, type IconSignal } from "@/components/three/service-icons";
import { useIsDark } from "@/components/use-is-dark";
import { useFinePointer } from "@/components/use-fine-pointer";
import type { Service } from "@/lib/services";

/**
 * Service card: a 3D scene of the service over a buyer's-eye summary of it —
 * what the engagement is, the three capabilities it leads with, and the number
 * the service is held to. The scene holds a still pose and plays only while the
 * card is hovered or keyboard-focused, and the service's tint drives the wash,
 * border, icon tile, rules and link through one custom property.
 */
export function ServiceCard({ service, index }: { service: Service; index?: number }) {
  const { dark, mounted } = useIsDark();
  const fine = useFinePointer();
  const signal = useRef<IconSignal>({ hover: false });
  const play = (on: boolean) => () => {
    signal.current.hover = on;
  };

  const headline = service.outcomes[0];

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onMouseEnter={play(true)}
      onMouseLeave={play(false)}
      onFocus={play(true)}
      onBlur={play(false)}
      style={{ "--tint": service.tint } as React.CSSProperties}
    >
      <div className="tint-card relative flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow,transform] duration-500 group-hover:-translate-y-0.5">
        {/* the service's colour, strongest at the top-left corner */}
        <div className="tint-wash pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-100" />

        {/* the scene needs a pointer to play, so phones get the still mark in
            the header row below instead of a stage that never moves */}
        {mounted && fine && (
          <div className="relative hidden h-24 shrink-0 sm:block [@media(min-height:860px)]:h-28">
            <ServiceIcon3D icon={service.icon} dark={dark} signal={signal} distance={5.6} className="absolute inset-0" />
          </div>
        )}

        <div className="relative flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-center gap-2.5">
            <span className="tint-tile grid size-9 shrink-0 place-items-center rounded-lg border">
              <ServiceIcon name={service.icon} className="size-[1.1rem]" />
            </span>
            <div className="min-w-0">
              <p className="tint-link font-mono text-[0.56rem] uppercase tracking-[0.16em]">
                {service.badge}
              </p>
              <h3 className="font-display text-[1.07rem] leading-tight">{service.name}</h3>
            </div>
            {index !== undefined && (
              <span className="eyebrow ml-auto text-[0.56rem] text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
          </div>

          <p className="mt-3 line-clamp-3 text-[0.78rem] leading-relaxed text-muted-foreground">
            {service.pitch}
          </p>

          <ul className="mt-3 space-y-1.5">
            {service.capabilities.slice(0, 3).map((capability) => (
              <li key={capability} className="flex items-start gap-2 text-[0.73rem] leading-snug">
                <Check className="tint-check mt-[0.15rem] size-3 shrink-0" />
                <span className="text-foreground/80">{capability}</span>
              </li>
            ))}
          </ul>

          {/* the number the engagement is held to, then the way in */}
          <div className="tint-rule mt-auto flex items-end justify-between gap-3 border-t pt-3">
            <div className="min-w-0">
              <p className="tint-link font-mono text-[0.78rem] leading-none">{headline.metric}</p>
              <p className="mt-1 truncate text-[0.66rem] text-muted-foreground">{headline.label}</p>
            </div>
            <span className="tint-link inline-flex shrink-0 items-center gap-1 font-mono text-[0.62rem] uppercase tracking-[0.16em]">
              Learn more
              <ChevronRight className="size-3 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
