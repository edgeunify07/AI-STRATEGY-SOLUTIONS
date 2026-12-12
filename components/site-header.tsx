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
  { href: "/#pentest-features", label: "Free Pentest" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/articles", label: "Articles" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // The homepage hero is saturated (blue in light mode, black in dark), so
  // while the hero still covers the top of the viewport the header stays
  // fully transparent with white text — the hero gradient runs straight up
  // behind it (including the cursor glow, mirrored via CSS vars) with no
  // seam at all. Default assumption is "on hero" so the very first paint is
  // already correct; the rAF loop below only flips it once the hero's
  // bottom edge actually passes under the header.
  const onHeroTop = !scrolled && pathname === "/" && !open;

  useEffect(() => {
    let raf = 0;
    let stopped = false;
    const measure = () => {
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      if (hero) {
        const rect = hero.getBoundingClientRect();
        // Only trust a real layout: before mount the rect is all zeros,
        // which would wrongly read as "hero already gone".
        if (rect.height > 0) setScrolled(rect.bottom <= 72);
      }
      if (!stopped) raf = window.requestAnimationFrame(measure);
    };
    raf = window.requestAnimationFrame(measure);
    return () => {
      stopped = true;
      window.cancelAnimationFrame(raf);
    };
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        onHeroTop
          ? "border-b border-transparent text-white [background:radial-gradient(520px_circle_at_var(--mx,50%)_var(--my,42%),rgba(255,255,255,0.20),transparent_65%)] dark:[background:radial-gradient(520px_circle_at_var(--mx,50%)_var(--my,42%),rgba(255,255,255,0.09),transparent_65%)]"
          : scrolled || open
            ? "border-b border-border bg-background/85 backdrop-blur-xl"
            : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          data-brand-link
          aria-label="AI Strategy Solution — home"
          className={cn(
            "-m-2 rounded-md p-2 outline-none transition-colors duration-300 focus-visible:ring-2",
            onHeroTop
              ? "text-white focus-visible:ring-white/70"
              : "text-foreground focus-visible:ring-ring",
          )}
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
                onHeroTop
                  ? pathname === item.href || pathname.startsWith(item.href + "/")
                    ? "text-white"
                    : "text-white/75 hover:text-white"
                  : pathname === item.href || pathname.startsWith(item.href + "/")
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "absolute inset-x-3.5 -bottom-0.5 h-px origin-left transition-transform duration-300 ease-out",
                  onHeroTop ? "bg-sky-200" : "bg-primary",
                  pathname === item.href || pathname.startsWith(item.href + "/")
                    ? "scale-x-100"
                    : "scale-x-0 group-hover:scale-x-100",
                )}
              />
            </Link>
          ))}
        </nav>

        <div className={cn("flex items-center gap-2 transition-colors duration-300", onHeroTop && "text-white")}>
          <ThemeToggle />
          <span className="hidden sm:inline-block">
            <Magnetic strength={0.25}>
              <Button
                asChild
                size="sm"
                className={cn(
                  onHeroTop &&
                    "bg-white text-[#04122e] shadow-[0_12px_30px_-12px_rgba(4,18,46,0.7)] hover:bg-sky-50",
                )}
              >
                <Link href="/#start-pentest">Free pentest</Link>
              </Button>
            </Magnetic>
          </span>
          <Button
            variant="ghost"
            size="icon"
            className={cn("md:hidden", onHeroTop && "text-white hover:bg-white/10")}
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
              <Link href="/#start-pentest">Free pentest</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
