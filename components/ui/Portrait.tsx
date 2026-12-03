import { cn } from "@/lib/utils";

/**
 * Generated portrait placeholder: initials on a tinted instrument plate.
 * TODO(content): replace with real photography (next/image) when available.
 */
const tints = {
  pine: "bg-pine text-bone",
  sage: "bg-sage-light text-pine-deep",
  amber: "bg-accent-soft text-accent-text",
  clay: "bg-[#D9C5B6] text-[#4A3225]",
} as const;

export function Portrait({
  name,
  initials,
  tint = "pine",
  className,
  caption = "Northfield · Clinician",
}: {
  name: string;
  initials: string;
  tint?: keyof typeof tints;
  className?: string;
  caption?: string;
}) {
  return (
    <div
      className={cn("relative isolate overflow-hidden", tints[tint], className)}
      role="img"
      aria-label={`Portrait placeholder for ${name}: initials ${initials.split("").join(" ")}`}
    >
      <div className="absolute inset-0 grid-paper opacity-[0.22]" aria-hidden="true" />
      <svg
        viewBox="0 0 200 200"
        className="absolute -right-12 -top-12 h-56 w-56 opacity-25"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="100" cy="100" r="84" stroke="currentColor" strokeWidth="0.8" />
        <circle cx="100" cy="100" r="64" stroke="currentColor" strokeWidth="0.8" />
        <path d="M16 100h30l8-12 9 26 8-14h113" stroke="currentColor" strokeWidth="0.9" />
      </svg>

      <div className="relative flex h-full flex-col justify-between p-5">
        <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] opacity-60">
          {caption}
        </span>
        <span className="font-display text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[0.85] tracking-[-0.04em]">
          {initials}
        </span>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] opacity-45">
          Photograph pending
        </span>
      </div>
    </div>
  );
}
