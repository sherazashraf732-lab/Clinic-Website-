"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Animation 2 — Spotlight glow grid.
 * Pointer position is written to --mx/--my on the grid; every card border lights
 * in amber where the light touches it, via a mask-composite border layer.
 * Idle state has no glow at all (the vars start far off-grid).
 */
export function SpotlightGrid({
  children,
  className,
  tone = "dark",
}: {
  children: ReactNode;
  className?: string;
  tone?: "dark" | "light";
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const element = ref.current;
    if (!element) return;
    const bounds = element.getBoundingClientRect();
    element.style.setProperty("--mx", `${event.clientX - bounds.left}px`);
    element.style.setProperty("--my", `${event.clientY - bounds.top}px`);
  };

  const handlePointerLeave = () => {
    const element = ref.current;
    if (!element) return;
    element.style.setProperty("--mx", "-999px");
    element.style.setProperty("--my", "-999px");
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ ["--mx" as string]: "-999px", ["--my" as string]: "-999px" }}
      className={cn(
        "group/spotlight relative",
        tone === "dark" ? "text-bone" : "text-ink",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SpotlightCard({
  children,
  className,
  tone = "dark",
}: {
  children: ReactNode;
  className?: string;
  tone?: "dark" | "light";
}) {
  const borderGradient =
    "radial-gradient(240px circle at var(--mx) var(--my), rgba(224,146,58,0.85), rgba(224,146,58,0.18) 45%, transparent 70%)";
  const fillGradient =
    "radial-gradient(320px circle at var(--mx) var(--my), rgba(224,146,58,0.10), transparent 70%)";

  return (
    <div
      className={cn(
        "group/card relative isolate overflow-hidden transition-colors duration-500",
        tone === "dark"
          ? "border border-bone/10 bg-pine-deep/50 hover:bg-pine-deep/70"
          : "border border-ink/10 bg-paper hover:bg-white",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
        style={{ background: fillGradient }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          padding: "1px",
          background: borderGradient,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      {children}
    </div>
  );
}
