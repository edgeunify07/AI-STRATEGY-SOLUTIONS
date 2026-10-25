"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { Tilt } from "@/components/tilt";
import { ServiceIcon3D, type IconSignal } from "@/components/three/service-icons";
import { useIsDark } from "@/components/use-is-dark";
import type { Service } from "@/lib/services";
import { cn } from "@/lib/utils";

/** Bento card: a sculpted 3D icon over the copy; hovering energises the icon. */
export function ServiceCard({
  service,
  index,
  featured = false,
}: {
  service: Service;
  index?: number;
  featured?: boolean;
}) {
  const { dark, mounted } = useIsDark();
  const signal = useRef<IconSignal>({ hover: false });

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group block h-full"
      onMouseEnter={() => (signal.current.hover = true)}
      onMouseLeave={() => (signal.current.hover = false)}
      onFocus={() => (signal.current.hover = true)}
      onBlur={() => (signal.current.hover = false)}
    >
      <Tilt className="h-full" max={5}>
        <div
          className={cn(
            "relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-[border-color,box-shadow] duration-500",
            "group-hover:border-primary/50 group-hover:shadow-[0_30px_80px_-40px_var(--primary)]",
          )}
        >
          {/* ember wash that rises on hover */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(60%_60%_at_50%_35%,var(--glow),transparent_70%)] opacity-50 transition-opacity duration-500 group-hover:opacity-100" />

          <div className={cn("relative", featured ? "h-72 lg:h-[22rem]" : "h-48")}>
            {mounted && (
              <ServiceIcon3D
                icon={service.icon}
                dark={dark}
                signal={signal}
                distance={featured ? 6.4 : 5}
                className="absolute inset-0"
              />
            )}
          </div>

          <div className={cn("relative mt-auto p-6", featured && "lg:p-8")}>
            <div className="flex items-start justify-between gap-4">
              <div>
                {index !== undefined && (
                  <p className="eyebrow text-[0.62rem] text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                )}
                <h3 className={cn("mt-2 font-display", featured ? "text-3xl" : "text-2xl")}>{service.name}</h3>
              </div>
              <ArrowUpRight className="mt-1 size-5 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{service.short}</p>
            {featured && (
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {service.capabilities.slice(0, 4).map((c) => (
                  <li key={c} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="h-1 w-1 rounded-full bg-primary" />
                    {c}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Tilt>
    </Link>
  );
}
