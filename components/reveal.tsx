"use client";

import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays `enter` the first time the element comes into view.
 *
 * An IntersectionObserver rather than a ScrollTrigger: the browser recomputes it
 * from the live layout, so a viewport that changes height mid-scroll — an iOS URL
 * bar sliding away — can never strand the element at opacity 0, which is what
 * left whole sections of the phone layout blank.
 */
function onFirstView(el: Element, enter: () => void) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      enter();
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  observer.observe(el);
  return () => observer.disconnect();
}

type RevealProps = React.HTMLAttributes<HTMLDivElement> & {
  delay?: number;
  y?: number;
  /** stagger direct children instead of the container itself */
  stagger?: number;
  /** drift the element as it passes through the viewport */
  parallax?: number;
};

export function Reveal({
  className,
  children,
  delay = 0,
  y = 28,
  stagger,
  parallax,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) {
      gsap.set(el, { opacity: 1, clearProps: "transform" });
      return;
    }

    const targets = stagger ? Array.from(el.children) : [el];
    gsap.set(targets, { opacity: 0, y });

    const stop = onFirstView(el, () => {
      gsap.to(targets, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay,
        ease: "power3.out",
        stagger: stagger ?? 0,
      });
    });

    // parallax rides the scroll position, so it stays a wide-screen touch
    let trigger: ScrollTrigger | undefined;
    if (parallax && window.matchMedia("(hover: hover) and (min-width: 768px)").matches) {
      const tween = gsap.fromTo(
        el,
        { yPercent: parallax },
        {
          yPercent: -parallax,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
        },
      );
      trigger = tween.scrollTrigger;
    }

    return () => {
      stop();
      trigger?.kill();
      gsap.killTweensOf(targets);
    };
  }, [delay, y, stagger, parallax]);

  return (
    <div ref={ref} className={cn(className)} {...props}>
      {children}
    </div>
  );
}

/** Heading whose words rise into place as it scrolls in. */
export function RevealHeading({
  children,
  className,
  as: Tag = "h2",
  delay = 0,
}: {
  children: string;
  className?: string;
  as?: "h1" | "h2" | "h3";
  delay?: number;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    if (reduced()) {
      gsap.set(words, { yPercent: 0, opacity: 1 });
      return;
    }

    gsap.set(words, { yPercent: 110, opacity: 0 });

    const stop = onFirstView(el, () => {
      gsap.to(words, {
        yPercent: 0,
        opacity: 1,
        duration: 0.85,
        delay,
        ease: "power4.out",
        stagger: 0.055,
      });
    });

    return () => {
      stop();
      gsap.killTweensOf(words);
    };
  }, [delay, children]);

  const words = children.split(" ");

  return (
    <Tag ref={ref as never} className={className}>
      {words.map((word, i) => (
        // the gap is a text node between the boxes: a space inside one is
        // trimmed from its shrink-to-fit width and then clipped away
        <Fragment key={`${word}-${i}`}>
          <span className="inline-block overflow-hidden align-bottom">
            <span data-word className="inline-block will-change-transform">
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
