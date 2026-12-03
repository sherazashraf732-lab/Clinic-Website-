"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Headline lines rise from masks (yPercent 110, stagger 0.1).
 * Lines are real text, hidden from assistive tech in favour of the aria-label.
 */
export function SplitText({
  lines,
  className,
  lineClassName,
  delay = 0,
  as: Tag = "h1",
}: {
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  as?: "h1" | "h2" | "p" | "div";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const element = ref.current;
      if (!element) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          element.querySelectorAll("[data-line-inner]"),
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 1.25,
            ease: "expo.out",
            stagger: 0.1,
            delay,
          },
        );
      });

      return () => media.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref}>
      <Tag className={cn(className)} aria-label={lines.join(" ")}>
        {lines.map((line) => (
          <span key={line} className="block overflow-hidden pb-[0.06em]">
            <span
              data-line-inner
              aria-hidden="true"
              className={cn("block will-change-transform", lineClassName)}
            >
              {line}
            </span>
          </span>
        ))}
      </Tag>
    </div>
  );
}
