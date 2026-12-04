import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Logo mark: the clinic's pulse trace inside an instrument plate.
 * The same trace becomes section dividers and the loading/404 motif.
 */
export function LogoMark({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-xs",
        tone === "dark" ? "bg-forest text-bone" : "bg-cream text-forest",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        <path
          d="M2 13h3.2l1.4-4.6 2.1 9.2L11 6.6l2.2 10.1 1.6-3.7H22"
          stroke="#5EE6A0"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Logo({
  tone = "dark",
  className,
  href = "/",
}: {
  tone?: "dark" | "light";
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group flex items-center gap-3", className)}
      aria-label="Northfield Family Medicine — home"
    >
      <LogoMark tone={tone} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.0625rem] font-semibold tracking-[-0.02em]",
            tone === "dark" ? "text-ink" : "text-bone",
          )}
        >
          Northfield
        </span>
        <span
          className={cn(
            "mt-1 font-mono text-[8.5px] uppercase tracking-[0.18em]",
            tone === "dark" ? "text-ink-mute" : "text-bone/55",
          )}
        >
          Family Medicine
        </span>
      </span>
    </Link>
  );
}
