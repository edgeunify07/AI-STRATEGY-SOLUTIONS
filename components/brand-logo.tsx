import { LOGO_VIEWBOX, MARK, MARK_VIEWBOX, WORDMARK, WORDMARK_DOT } from "@/lib/logo-paths";
import { cn } from "@/lib/utils";

/**
 * The AI Strategy Solutions logo as live vector paths. Fill is `currentColor`, so it follows
 * the theme with no background; each part is addressable so the lockup can animate. Hover and
 * intro choreography live in `globals.css` under `.brand-logo`, keyed off a `[data-brand-link]`
 * ancestor.
 */
export function BrandLogo({
  variant = "full",
  intro = false,
  className,
}: {
  variant?: "full" | "mark";
  /** play the assemble-in animation on mount (use once, e.g. in the header) */
  intro?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox={variant === "full" ? LOGO_VIEWBOX : MARK_VIEWBOX}
      role="img"
      aria-label="AI Strategy Solutions"
      fill="currentColor"
      fillRule="evenodd"
      className={cn("brand-logo block h-auto overflow-visible", intro && "brand-logo--intro", className)}
    >
      <g data-mark>
        <path data-part="a-outer" d={MARK.aOuter} />
        <path data-part="a-inner" d={MARK.aInner} />
        <path data-part="i-stem" d={MARK.iStem} />
        <path data-part="s-bottom" d={MARK.sBottom} />
        <path data-part="s-top" d={MARK.sTop} />
        <path data-part="i-dot" d={MARK.iDot} />
      </g>
      {variant === "full" && (
        <g data-wordmark>
          {WORDMARK.map((d, i) => (
            <path key={i} data-glyph d={d} style={{ "--i": i } as React.CSSProperties} />
          ))}
          <path data-part="word-dot" d={WORDMARK_DOT} style={{ "--i": 16 } as React.CSSProperties} />
        </g>
      )}
    </svg>
  );
}
