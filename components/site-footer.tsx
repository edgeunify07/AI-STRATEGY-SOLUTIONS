import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { SERVICES } from "@/lib/services";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              href="/"
              data-brand-link
              aria-label="AI Strategy Solution — home"
              className="-m-2 inline-block rounded-md p-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <BrandLogo className="h-8 w-auto" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Free AI penetration testing, plus agents, automation and voice systems — designed,
              built and supported end to end.
            </p>
            <Link
              href="/#start-pentest"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Start a free pentest →
            </Link>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Services
            </p>
            <ul className="mt-3 space-y-1 sm:mt-4 sm:space-y-1.5">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Company
            </p>
            <ul className="mt-3 space-y-1 sm:mt-4 sm:space-y-1.5">
              {[
                { href: "/about", label: "About" },
                { href: "/work", label: "Work" },
                { href: "/articles", label: "Articles" },
                { href: "/contact", label: "Contact" },
                { href: "/privacy", label: "Privacy" },
                { href: "/terms", label: "Terms" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Get in touch
            </p>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground sm:mt-4 sm:space-y-1.5">
              <li>
                <a href="mailto:hi@aistrategysolution.com" className="inline-block py-1 hover:text-foreground">
                  hi@aistrategysolution.com
                </a>
              </li>
              <li>
                <a href="tel:+15551234567" className="inline-block py-1 hover:text-foreground">
                  +1 (555) 123-4567
                </a>
              </li>
              <li>San Francisco, CA</li>
              <li>Mon–Fri, 9am–6pm PST</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AI Strategy Solution. All rights reserved.</p>
          <p>Built in San Francisco.</p>
        </div>
      </div>
    </footer>
  );
}
