import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ServiceIcon } from "@/components/service-icon";
import type { Service } from "@/lib/services";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link href={`/services/${service.slug}`} className="group block">
      <Card className="h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_12px_40px_-24px_var(--glow)]">
        <div className="flex items-start justify-between">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-muted text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <ServiceIcon name={service.icon} className="size-5" />
          </span>
          <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
        <h3 className="mt-5 text-lg font-semibold tracking-tight">{service.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.short}</p>
        <ul className="mt-5 space-y-1.5">
          {service.capabilities.slice(0, 3).map((c) => (
            <li key={c} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="h-1 w-1 rounded-full bg-primary" />
              {c}
            </li>
          ))}
        </ul>
      </Card>
    </Link>
  );
}
