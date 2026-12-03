import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "accent" | "pine" | "open" | "light";
  className?: string;
}) {
  const tones = {
    neutral: "border-ink/15 text-ink-soft bg-transparent",
    accent: "border-accent/40 text-accent-text bg-accent/[0.07]",
    pine: "border-pine/20 text-pine bg-pine/[0.06]",
    open: "border-open/30 text-open bg-open/[0.08]",
    light: "border-bone/25 text-bone/80",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase leading-none tracking-[0.12em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
