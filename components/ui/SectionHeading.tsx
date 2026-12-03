import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/Reveal";

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "left",
  tone = "dark",
  className,
  children,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  align?: "left" | "between";
  tone?: "dark" | "light";
  className?: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "between" ? "md:flex-row md:items-end md:justify-between" : "",
        className,
      )}
    >
      <Reveal className="max-w-3xl">
        {eyebrow ? (
          <p
            className={cn(
              "eyebrow mb-4 flex items-center gap-3",
              tone === "light" && "text-sage-light",
            )}
          >
            <span
              className={cn(
                "inline-block h-px w-8",
                tone === "light" ? "bg-sage-light/60" : "bg-ink/30",
              )}
              aria-hidden="true"
            />
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            "text-display-m font-semibold balance",
            tone === "light" ? "text-bone" : "text-ink",
          )}
        >
          {title}
        </h2>
        {body ? (
          <div
            className={cn(
              "mt-5 max-w-prose text-body-lg",
              tone === "light" ? "text-bone/70" : "text-ink-soft",
            )}
          >
            {body}
          </div>
        ) : null}
        {children}
      </Reveal>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
