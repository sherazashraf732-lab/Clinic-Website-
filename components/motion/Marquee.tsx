"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Infinite strip. Speed and skew react to scroll velocity.
 * The same markup renders as a static wrapped list with reduced motion.
 */
export function Marquee({
  children,
  className,
  speed = 34,
}: {
  children: ReactNode;
  className?: string;
  speed?: number;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track || prefersReducedMotion()) return;

      const tween = gsap.to(track, {
        xPercent: -50,
        duration: speed,
        ease: "none",
        repeat: -1,
      });

      const velocityTrigger = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const velocity = self.getVelocity();
          const factor = gsap.utils.clamp(1, 4.5, 1 + Math.abs(velocity) / 900);
          gsap.to(tween, { timeScale: factor, duration: 0.4, overwrite: true });
          gsap.to(track, {
            skewX: gsap.utils.clamp(-5, 5, -velocity / 420),
            duration: 0.35,
            ease: "power2.out",
            overwrite: "auto",
          });
        },
      });

      return () => {
        velocityTrigger.kill();
        tween.kill();
      };
    },
    { scope: wrapperRef },
  );

  return (
    <div
      ref={wrapperRef}
      className={cn("overflow-hidden", className)}
      aria-label="Insurance plans accepted"
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
