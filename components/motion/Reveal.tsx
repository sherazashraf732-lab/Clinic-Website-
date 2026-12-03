"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  /** Set false to skip the scroll trigger (above-the-fold content). */
  scroll?: boolean;
}

/**
 * Animation 4 — Scroll reveal.
 * 40px rise with opacity 0.15 → 1, expo.out over 1.2s, once at top 88%.
 * No CSS opacity:0 anywhere, so content is fully readable without JavaScript.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  distance = 40,
  scroll = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const element = ref.current;
      if (!element) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          element,
          { y: distance, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: "expo.out",
            delay,
            scrollTrigger: scroll
              ? { trigger: element, start: "top 88%", once: true }
              : undefined,
          },
        );
      });

      return () => media.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}
