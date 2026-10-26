"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Magnetic } from "@/components/magnetic";
import { BrandLogo } from "@/components/brand-logo";
import { SERVICES } from "@/lib/services";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-border bg-background/80 backdrop-blur-xl"
          : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          data-brand-link
          aria-label="AI Strategy Solutions — home"
          className="-m-2 rounded-md p-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BrandLogo intro className="h-[22px] w-auto sm:h-7" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative rounded-full px-3.5 py-2 font-display text-[1.02rem] transition-colors duration-300",
                pathname === item.href || pathname.startsWith(item.href + "/")
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-primary transition-transform duration-300 ease-out",
                  pathname === item.href || pathname.startsWith(item.href + "/")
                    ? "scale-x-100"
                    : "scale-x-0 group-hover:scale-x-100",
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <span className="hidden sm:inline-block">
            <Magnetic strength={0.25}>
              <Button asChild size="sm">
                <Link href="/contact">Talk to an expert</Link>
              </Button>
            </Magnetic>
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="mx-auto max-w-6xl px-5 py-4 sm:px-8">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block border-b border-border py-3 text-sm transition-colors hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
            <p className="pt-4 pb-2 text-xs uppercase tracking-wider text-muted-foreground">
              Services
            </p>
            {SERVICES.map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="block py-2 text-sm text-muted-foreground"
              >
                {s.name}
              </Link>
            ))}
            <Button asChild className="mt-4 w-full">
              <Link href="/contact">Talk to an expert</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
