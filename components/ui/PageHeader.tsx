import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Crumb {
  name: string;
  href: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <li>
          <Link
            href="/"
            className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute transition-colors hover:text-ink"
          >
            Home
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-2">
              <ChevronRight className="h-2.5 w-2.5 text-ink/30" aria-hidden="true" />
              {last ? (
                <span
                  aria-current="page"
                  className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink"
                >
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute transition-colors hover:text-ink"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs: Crumb[];
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("relative overflow-hidden border-b border-ink/10 bg-bone", className)}
    >
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-1/3 grid-paper opacity-50"
        aria-hidden="true"
        style={{
          maskImage: "linear-gradient(to left, #000, transparent)",
          WebkitMaskImage: "linear-gradient(to left, #000, transparent)",
        }}
      />
      <div className="shell relative pb-10 pt-6 md:pb-14 md:pt-8">
        <Breadcrumbs items={breadcrumbs} />
        {eyebrow ? (
          <p className="eyebrow mt-8 mb-3">{eyebrow}</p>
        ) : (
          <div className="mt-8" />
        )}
        <h1 className="max-w-4xl text-display-l font-semibold text-ink">{title}</h1>
        {description ? (
          <div className="mt-5 max-w-prose text-body-lg text-ink-soft">{description}</div>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
