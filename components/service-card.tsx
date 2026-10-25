import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tilt } from "@/components/tilt";
import { ServiceIcon } from "@/components/service-icon";
import type { Service } from "@/lib/services";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link href={`/services/${service.slug}`} className="group block h-full">
      <Tilt className="h-full">
        <Card className="h-full p-6 transition-[border-color,box-shadow] duration-300 group-hover:border-primary/40 group-hover:shadow-[0_18px_50px_-30px_var(--primary)]">
        <div className="flex items-start justify-between">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-muted text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <ServiceIcon name={service.icon} className="size-5" />
          </span>
          <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
        <h3 className="mt-5 text-lg font-semibold tracking-tight">{service.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.short}</p>
        <ul className="mt-5 space-y-1.5">
          {service.capabilities.slice(0, 3).map((c, i) => (
            <li
              key={c}
              className="flex items-center gap-2 text-xs text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5"
              style={{ transitionDelay: `${i * 40}ms` }}
            >
              <span className="h-1 w-1 rounded-full bg-primary" />
              {c}
            </li>
          ))}
        </ul>
        </Card>
      </Tilt>
    </Link>
  );
}
