"use client";

import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Animation 3 — Tilt card.
 * ±7° rotation from the cursor with perspective 1200px, a glare that follows the
 * pointer and content lifted on translateZ(40px). Disabled on touch/reduced motion.
 */
export function TiltCard({
  children,
  className,
  intensity = 7,
  glare = true,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
  glare?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLSpanElement>(null);

  const reset = () => {
    const frame = frameRef.current;
    if (!frame) return;
    gsap.to(frame, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.7,
      ease: "power3.out",
      overwrite: true,
    });
    if (glareRef.current) {
      gsap.to(glareRef.current, { opacity: 0, duration: 0.4, overwrite: true });
    }
  };

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const frame = frameRef.current;
    if (!frame) return;

    const bounds = frame.getBoundingClientRect();
    const px = (event.clientX - bounds.left) / bounds.width - 0.5;
    const py = (event.clientY - bounds.top) / bounds.height - 0.5;

    gsap.to(frame, {
      rotateX: -py * intensity * 2,
      rotateY: px * intensity * 2,
      duration: 0.5,
      ease: "power2.out",
      transformPerspective: 1200,
      overwrite: true,
    });

    if (glare && glareRef.current) {
      gsap.to(glareRef.current, {
        opacity: 0.5,
        duration: 0.3,
        overwrite: true,
      });
      gsap.to(glareRef.current, {
        x: `${px * 100 + 50}%`,
        y: `${py * 100 + 50}%`,
        duration: 0.5,
        ease: "power2.out",
      });
    }

    if (innerRef.current) {
      gsap.to(innerRef.current, {
        x: px * 5,
        y: py * 5,
        duration: 0.6,
        ease: "power2.out",
        overwrite: true,
      });
    }
  };

  return (
    <div
      className={cn("[perspective:1200px]", className)}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      <div
        ref={frameRef}
        className="relative h-full w-full transition-shadow duration-500 [transform-style:preserve-3d]"
      >
        {glare ? (
          <span
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-0"
            style={{
              background:
                "radial-gradient(320px circle at 0 0, rgba(250,249,244,0.55), transparent 55%)",
              mixBlendMode: "soft-light",
            }}
          />
        ) : null}
        <div ref={innerRef} className="h-full w-full [transform:translateZ(40px)]">
          {children}
        </div>
      </div>
    </div>
  );
}
