import { cn } from "@/lib/utils";

/** Tracked uppercase label with a short accent rule in front of it. */
export function Eyebrow({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3 text-foreground/80", className)}>
      <span aria-hidden className="h-0.5 w-8 shrink-0 rounded-full bg-primary" />
      {children}
    </p>
  );
}
