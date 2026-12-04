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
            className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-cream/55 transition-colors hover:text-mint"
          >
            Home
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.href}-${index}`} className="flex items-center gap-2">
              <ChevronRight className="h-2.5 w-2.5 text-cream/30" aria-hidden="true" />
              {last ? (
                <span
                  aria-current="page"
                  className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-cream"
                >
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-cream/55 transition-colors hover:text-mint"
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
      className={cn(
        "on-dark relative overflow-hidden bg-forest text-cream",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(60% 80% at 78% 0%, rgba(94,230,160,0.5), transparent 60%), radial-gradient(50% 60% at 10% 100%, rgba(15,58,46,0.9), transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-1/3 grid-paper-dark opacity-30"
        aria-hidden="true"
        style={{
          maskImage: "linear-gradient(to left, #000, transparent)",
          WebkitMaskImage: "linear-gradient(to left, #000, transparent)",
        }}
      />
      <div className="shell relative pb-16 pt-28 md:pb-24 md:pt-36">
        <Breadcrumbs items={breadcrumbs} />
        {eyebrow ? (
          <p className="eyebrow mt-8 mb-3 text-mint">{eyebrow}</p>
        ) : (
          <div className="mt-8" />
        )}
        <h1 className="max-w-4xl font-serif text-display-l text-cream">{title}</h1>
        {description ? (
          <div className="mt-5 max-w-prose text-body-lg text-cream/70">{description}</div>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-px h-10 w-full text-cream md:h-16"
        aria-hidden="true"
      >
        <path d="M0 90V38c240 34 480 34 720 8s480-26 720 14v30Z" fill="currentColor" />
      </svg>
    </section>
  );
}
