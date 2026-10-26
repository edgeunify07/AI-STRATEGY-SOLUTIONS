"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronRight } from "lucide-react";
import { ServiceIcon } from "@/components/service-icon";
import { ServiceIcon3D, type IconSignal } from "@/components/three/service-icons";
import { useIsDark } from "@/components/use-is-dark";
import type { Service } from "@/lib/services";

/**
 * Service card: a 3D scene of the service over its copy, washed in that service's
 * tint. The scene holds a still pose and plays only while the card is hovered or
 * keyboard-focused. The tint drives the wash, border, icon tile and link colour,
 * set as a custom property so one value styles the whole card.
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
      style={{ "--tint": service.tint } as React.CSSProperties}
    >
      <div
        className="tint-card relative flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow,transform] duration-500 group-hover:-translate-y-0.5"
      >
        {/* the service's colour, strongest at the top-left corner */}
        <div className="tint-wash pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="relative h-28 [@media(min-height:820px)]:h-32 [@media(min-height:880px)]:h-36">
          {mounted && (
            <ServiceIcon3D icon={service.icon} dark={dark} signal={signal} distance={5.6} className="absolute inset-0" />
          )}
          <span className="tint-pill absolute right-3 top-3 rounded-full border px-2.5 py-1 font-mono text-[0.56rem] uppercase tracking-[0.14em]">
            {service.badge}
          </span>
        </div>

        <div className="relative flex flex-1 flex-col p-4">
          <div className="flex items-center gap-2.5">
            <span className="tint-tile grid h-8 w-8 shrink-0 place-items-center rounded-lg border">
              <ServiceIcon name={service.icon} className="size-4" />
            </span>
            {index !== undefined && (
              <span className="eyebrow text-[0.56rem] text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
          </div>

          <h3 className="mt-2.5 font-display text-lg leading-tight">{service.name}</h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {service.short}
          </p>

          <span className="tint-link mt-auto inline-flex items-center gap-1 pt-3 font-mono text-[0.62rem] uppercase tracking-[0.16em]">
            Learn more
            <ChevronRight className="size-3 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
